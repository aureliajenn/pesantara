import { SignOutButton } from "@/components/auth/sign-out-button";
import { Card } from "@/components/ui/card";
import type { SalesUser } from "@/lib/mock-data/accounts";

export function AccountSettings({ user }: { user: SalesUser }) {
  return (
    <Card title="Akun Anda" action={<SignOutButton role="sales" />} className="md:max-w-150">
      <dl className="grid gap-3">
        {[
          { label: "Nama", value: user.name },
          { label: "Email", value: user.email },
          { label: "Peran", value: user.role },
        ].map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
