import type { Metadata } from "next";
import { AutoRefresh } from "@/components/auto-refresh";
import { SettingsView } from "@/components/settings/settings-view";
import { getLearnedTerms, getShopConsents, getTermChoices } from "@/lib/mock-data/settings";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pengaturan | Pesantara" };

export default async function SettingsPage() {
  const user = await requireSalesUser();
  const [terms, choices, consents] = await Promise.all([
    getLearnedTerms(),
    getTermChoices(),
    getShopConsents(),
  ]);
  return (
    <>
      <SettingsView user={user} terms={terms} choices={choices} consents={consents} />
      <AutoRefresh />
    </>
  );
}
