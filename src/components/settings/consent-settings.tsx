import { PromotionConsentSwitch } from "@/components/customers/promotion-consent";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/states";
import type { ShopConsent } from "@/lib/types";

export function ConsentSettings({ consents }: { consents: ShopConsent[] }) {
  if (!consents.length) {
    return <EmptyState title="Belum ada toko" description="Tambahkan toko di menu Pelanggan." />;
  }

  return (
    <Card title="Toko yang boleh dikirimi promosi" className="md:max-w-150">
      <ul className="grid divide-y divide-border">
        {consents.map(({ customerId, customerName, accepts, consent }) => (
          <li key={customerId} className="py-3 first:pt-0 last:pb-0">
            <PromotionConsentSwitch
              customerId={customerId}
              label={customerName}
              accepts={accepts}
              consent={consent}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}
