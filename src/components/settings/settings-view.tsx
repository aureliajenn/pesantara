"use client";

import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { AccountSettings } from "@/components/settings/account-settings";
import { ConsentSettings } from "@/components/settings/consent-settings";
import { TermSettings, type TermChoices } from "@/components/settings/term-settings";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { changeParams } from "@/lib/change-params";
import type { SalesUser } from "@/lib/mock-data/accounts";
import type { LearnedTerm, ShopConsent } from "@/lib/types";

const TABS = [
  { value: "istilah", label: "Istilah toko" },
  { value: "promosi", label: "Promosi" },
  { value: "akun", label: "Akun" },
] as const;

type SettingsViewProps = {
  user: SalesUser;
  terms: LearnedTerm[];
  choices: TermChoices;
  consents: ShopConsent[];
};

export function SettingsView({ user, terms, choices, consents }: SettingsViewProps) {
  const params = useSearchParams();
  const tab = TABS.find(({ value }) => value === params.get("bagian"))?.value ?? "istilah";

  return (
    <>
      <PageHeader title="Pengaturan" />
      <div className="grid grid-cols-1 gap-4 px-4 pb-6 lg:px-6">
        <FilterTabs
          label="Bagian pengaturan"
          options={TABS}
          value={tab}
          onValueChange={(bagian) => changeParams({ bagian, cari: null })}
        />
        {tab === "istilah" && <TermSettings terms={terms} choices={choices} />}
        {tab === "promosi" && <ConsentSettings consents={consents} />}
        {tab === "akun" && <AccountSettings user={user} />}
      </div>
    </>
  );
}
