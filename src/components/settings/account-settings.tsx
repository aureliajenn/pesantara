import { signOut } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";
import type { SalesUser } from "@/lib/mock-data/accounts";

export function AccountSettings({ user }: { user: SalesUser }) {
  return (
    <>
      <section
        aria-label="Profil"
        className="flex items-center gap-4 rounded-panel bg-[radial-gradient(60%_140%_at_100%_0,#a9d2ff,#a9d2ff00),linear-gradient(110deg,#fff,#e6f0fe)] p-5 shadow-panel lg:gap-5 lg:p-6"
      >
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 place-items-center rounded-full bg-linear-160 from-[#4d9bff] to-[#0f55c4] text-display font-semibold text-on-primary"
        >
          {user.name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-title font-semibold tracking-[-0.02em]">{user.name}</h2>
          <p className="text-table-head">{user.role}</p>
        </div>
        <form action={signOut.bind(null, "sales")}>
          <Button type="submit" variant="danger">
            Keluar
          </Button>
        </form>
      </section>
      <dl className="divide-y divide-border rounded-panel bg-surface px-5 py-2 shadow-panel lg:px-6">
        {[
          { label: "Nama", value: user.name },
          { label: "Email", value: user.email },
          { label: "Peran", value: user.role },
        ].map(({ label, value }) => (
          <div key={label} className="flex min-h-14 items-center justify-between gap-4 py-2">
            <dt className="font-semibold text-table-head">{label}</dt>
            <dd className="text-right wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
