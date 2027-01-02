"use client";

import { useSearchParams } from "next/navigation";
import { AccountIcon, PromotionIcon, TermIcon } from "@/components/icons";
import { PageContent } from "@/components/layout/page-content";
import { PageHeader } from "@/components/layout/page-header";
import { AccountSettings } from "@/components/settings/account-settings";
import { ConsentSettings } from "@/components/settings/consent-settings";
import { TermSettings, type TermChoices } from "@/components/settings/term-settings";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { changeParams } from "@/lib/change-params";
import type { SalesUser } from "@/lib/mock-data/accounts";
import type { LearnedTerm, ShopConsent } from "@/lib/types";

const TABS = [
  { value: "istilah", label: "Istilah toko", Icon: TermIcon },
  { value: "promosi", label: "Promosi", Icon: PromotionIcon },
  { value: "akun", label: "Akun", Icon: AccountIcon },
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
      <PageContent>
        <FilterTabs
          variant="menu"
          label="Bagian pengaturan"
          className="max-md:w-full max-md:*:flex-1 max-md:*:justify-center"
          options={TABS}
          value={tab}
          onValueChange={(bagian) => changeParams({ bagian, cari: null })}
        />
        {tab === "istilah" && <TermSettings terms={terms} choices={choices} />}
        {tab === "promosi" && <ConsentSettings consents={consents} />}
        {tab === "akun" && <AccountSettings user={user} />}
      </PageContent>
    </>
  );
}
