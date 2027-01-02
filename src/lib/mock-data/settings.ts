import { listShops } from "@/lib/mock-data/chats";
import { addShopWithPhone, findShopProblem, type ShopProblem } from "@/lib/mock-data/customers";
import { getTerms, isInStock, saveTerm } from "@/lib/mock-data/learned-terms";
import { acceptsPromotions, getPromotionConsent } from "@/lib/mock-data/promotions";
import { getItem, getSkus } from "@/lib/mock-data/stock";
import type { LearnedTerm, ShopConsent } from "@/lib/types";

export async function getLearnedTerms(): Promise<LearnedTerm[]> {
  const names = new Map(listShops().map(({ id, name }) => [id, name]));
  return getTerms()
    .map((term) => ({
      ...term,
      customerName: names.get(term.customerId) ?? "",
      inStock: isInStock(term.productName),
    }))
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function getTermChoices() {
  return {
    products: [...new Set(getSkus().map((sku) => getItem(sku).productName))].sort(),
    shops: listShops()
      .map(({ id, name }) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export async function getShopConsents(): Promise<ShopConsent[]> {
  return listShops()
    .map(({ id, name }) => ({
      customerId: id,
      customerName: name,
      accepts: acceptsPromotions(id),
      consent: getPromotionConsent(id),
    }))
    .sort((a, b) => a.customerName.localeCompare(b.customerName));
}

// The shop is an id, or the name and phone of a shop that does not exist yet.
// Returns why that new shop was refused, or null when the term is saved.
export async function storeTerm(
  shop: { id: string } | { name: string; phone: string },
  term: string,
  productName: string,
  id?: string,
): Promise<ShopProblem | null> {
  if (!("id" in shop)) {
    const problem = findShopProblem(shop.name, shop.phone);
    if (problem) return problem;
  }
  const known =
    "id" in shop
      ? listShops().find((other) => other.id === shop.id)
      : addShopWithPhone(shop.name, shop.phone);
  if (!known) return "SHOP_TAKEN";
  saveTerm(known.id, { term, productName }, "MANUAL", id);
  return null;
}
