import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { endSession, findSalesUser, findShop } from "@/lib/mock-data/accounts";

// Separate cookies let one browser be signed in as sales and as an agent.
const COOKIES = { sales: "sales_session", agent: "agent_session" };

export type SessionRole = keyof typeof COOKIES;

export async function startSession(role: SessionRole, token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIES[role], token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

export async function closeSession(role: SessionRole) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIES[role])?.value;
  if (token) await endSession(token);
  cookieStore.delete(COOKIES[role]);
}

export async function getSalesUser() {
  const token = (await cookies()).get(COOKIES.sales)?.value;
  return token ? findSalesUser(token) : null;
}

export async function getAgentShop() {
  const token = (await cookies()).get(COOKIES.agent)?.value;
  return token ? findShop(token) : null;
}

export async function requireSalesUser() {
  return (await getSalesUser()) ?? redirect("/masuk");
}

export async function requireAgentShop() {
  return (await getAgentShop()) ?? redirect("/agen/masuk");
}
