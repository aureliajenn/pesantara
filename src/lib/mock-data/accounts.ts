import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

// Made-up accounts for the demo. The backend replaces this file.

export type SalesUser = { id: string; name: string; role: string; email: string };
export type AgentShop = { id: string; name: string };

type Role = "sales" | "agent";
type StoredPassword = { salt: string; hash: Buffer };
type Accounts = {
  sales: (SalesUser & { password: StoredPassword })[];
  shops: (AgentShop & { phone: string; password: StoredPassword })[];
  sessions: Map<string, { role: Role; accountId: string }>;
};

const DEMO_PASSWORD = "contoh-saja";
const DEMO_SHOPS = ["Mawar", "Anggrek", "Cempaka", "Kenanga", "Anyelir"];

const store = globalThis as typeof globalThis & { mockAccounts?: Accounts };

function hashPassword(password: string, salt = randomBytes(16).toString("hex")): StoredPassword {
  return { salt, hash: scryptSync(password, salt, 32) };
}

function isPassword(password: string, stored: StoredPassword) {
  return timingSafeEqual(hashPassword(password, stored.salt).hash, stored.hash);
}

function seed(): Accounts {
  return {
    sales: [
      {
        id: "rani",
        name: "Rani",
        role: "Sales",
        email: "rani@contoh.test",
        password: hashPassword(DEMO_PASSWORD),
      },
    ],
    shops: DEMO_SHOPS.map((name, index) => ({
      id: name.toLowerCase(),
      name: `Toko ${name}`,
      phone: `08120000000${index + 1}`,
      password: hashPassword(DEMO_PASSWORD),
    })),
    sessions: new Map(),
  };
}

function getAccounts() {
  return (store.mockAccounts ??= seed());
}

function createSession(role: Role, accountId: string) {
  const token = randomUUID();
  getAccounts().sessions.set(token, { role, accountId });
  return token;
}

// Each function returns a session token, or null when the account does not match.
export async function signInSalesUser(email: string, password: string): Promise<string | null> {
  const user = getAccounts().sales.find((account) => account.email === email.toLowerCase());
  return user && isPassword(password, user.password) ? createSession("sales", user.id) : null;
}

export async function signInShop(phone: string, password: string): Promise<string | null> {
  const shop = getAccounts().shops.find((account) => account.phone === phone);
  return shop && isPassword(password, shop.password) ? createSession("agent", shop.id) : null;
}

export async function registerShop(
  name: string,
  phone: string,
  password: string,
): Promise<{ token: string } | { taken: "name" | "phone" }> {
  const { shops } = getAccounts();
  if (shops.some((shop) => shop.phone === phone)) return { taken: "phone" };
  if (shops.some((shop) => shop.name.toLowerCase() === name.toLowerCase())) {
    return { taken: "name" };
  }
  const id = `shop-${randomUUID()}`;
  shops.push({ id, name, phone, password: hashPassword(password) });
  return { token: createSession("agent", id) };
}

export function getShopPhone(shopId: string) {
  return getAccounts().shops.find((shop) => shop.id === shopId)?.phone ?? null;
}

export function findPhoneOwner(phone: string) {
  return getAccounts().shops.find((shop) => shop.phone === phone)?.name ?? null;
}

// Made by sales. Returns false when the phone number belongs to another shop.
export function createShopAccount(shop: AgentShop, phone: string, password: string) {
  const { shops } = getAccounts();
  if (shops.some((other) => other.phone === phone || other.id === shop.id)) return false;
  shops.push({ ...shop, phone, password: hashPassword(password) });
  return true;
}

// Whoever is signed in with the old password has to sign in again.
export function resetShopAccount(shopId: string, phone: string, password: string) {
  const { shops, sessions } = getAccounts();
  const shop = shops.find((other) => other.id === shopId);
  if (!shop || shops.some((other) => other.phone === phone && other !== shop)) return false;
  shop.phone = phone;
  shop.password = hashPassword(password);
  for (const [token, { role, accountId }] of sessions) {
    if (role === "agent" && accountId === shopId) sessions.delete(token);
  }
  return true;
}

export function isShopNameTaken(name: string) {
  return getAccounts().shops.some((shop) => shop.name.toLowerCase() === name.toLowerCase());
}

export async function findSalesUser(token: string): Promise<SalesUser | null> {
  const { sales, sessions } = getAccounts();
  const session = sessions.get(token);
  const user = session?.role === "sales" && sales.find(({ id }) => id === session.accountId);
  return user ? { id: user.id, name: user.name, role: user.role, email: user.email } : null;
}

export async function findShop(token: string): Promise<AgentShop | null> {
  const { shops, sessions } = getAccounts();
  const session = sessions.get(token);
  const shop = session?.role === "agent" && shops.find(({ id }) => id === session.accountId);
  return shop ? { id: shop.id, name: shop.name } : null;
}

export async function endSession(token: string): Promise<void> {
  getAccounts().sessions.delete(token);
}
