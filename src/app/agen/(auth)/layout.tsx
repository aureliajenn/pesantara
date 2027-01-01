import { redirect } from "next/navigation";
import { getAgentShop } from "@/lib/session";

export default async function AgentAuthLayout({ children }: { children: React.ReactNode }) {
  if (await getAgentShop()) redirect("/agen");
  return children;
}
