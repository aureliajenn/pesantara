import { randomUUID } from "node:crypto";
import { describeCustomer } from "@/lib/customer-traits";
import {
  createShopAccount,
  getShopPhone,
  isShopNameTaken,
  resetShopPassword,
} from "@/lib/mock-data/accounts";
import { addChat, listShops } from "@/lib/mock-data/chats";
import { listShopOrders } from "@/lib/mock-data/orders";
import {
  acceptsPromotions,
  getPromotionConsent,
  getPromotionStore,
  priceItem,
  setPromotionConsent,
  validUntil,
} from "@/lib/mock-data/promotions";
import type { Customer, CustomerSummary } from "@/lib/types";

function findShop(customerId: string) {
  return listShops().find((shop) => shop.id === customerId);
}

export async function getCustomers(): Promise<CustomerSummary[]> {
  return listShops()
    .map(({ id, name }) => {
      const orders = listShopOrders(id);
      return {
        id,
        name,
        orderCount: orders.length,
        lastOrderedAt: orders[0]?.orderedAt ?? null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getCustomer(customerId: string): Promise<Customer | null> {
  const shop = findShop(customerId);
  if (!shop) return null;
  const orders = listShopOrders(customerId);
  return {
    id: shop.id,
    name: shop.name,
    discountPercent: shop.discount,
    phone: getShopPhone(customerId),
    acceptsPromotions: acceptsPromotions(customerId),
    consent: getPromotionConsent(customerId),
    orders,
    traits: describeCustomer(orders),
    offers: getPromotionStore()
      .filter(
        (promotion) =>
          promotion.customerId === customerId && ["SENT", "ACCEPTED"].includes(promotion.status),
      )
      .flatMap((promotion) =>
        promotion.items.map((item) => ({
          ...priceItem(item),
          validUntil: validUntil(promotion),
        })),
      ),
  };
}

export async function changeConsent(customerId: string, accepts: boolean): Promise<void> {
  if (!findShop(customerId)) throw new Error("Shop not found");
  setPromotionConsent(customerId, accepts, "Dicatat sales");
}

function isNameTaken(name: string) {
  const known = listShops().some((shop) => shop.name.toLowerCase() === name.toLowerCase());
  return known || isShopNameTaken(name);
}

export function isShopWithoutAccount(name: string) {
  return listShops().some(
    (shop) => shop.name.toLowerCase() === name.toLowerCase() && !getShopPhone(shop.id),
  );
}

// A shop without an account. Null when the name is taken.
export function addShop(name: string) {
  return isNameTaken(name) ? null : addChat({ id: `shop-${randomUUID()}`, name });
}

export async function addCustomer(
  name: string,
  phone: string,
  password: string,
): Promise<{ id: string } | { taken: "name" | "phone" }> {
  if (isNameTaken(name)) return { taken: "name" };
  const shop = { id: `shop-${randomUUID()}`, name };
  if (!createShopAccount(shop, phone, password)) return { taken: "phone" };
  addChat(shop);
  return { id: shop.id };
}

// Both return false when the account changed in the meantime.
export async function createAccount(
  customerId: string,
  phone: string,
  password: string,
): Promise<boolean> {
  const shop = findShop(customerId);
  return shop ? createShopAccount({ id: shop.id, name: shop.name }, phone, password) : false;
}

export async function resetPassword(customerId: string, password: string): Promise<boolean> {
  return resetShopPassword(customerId, password);
}
