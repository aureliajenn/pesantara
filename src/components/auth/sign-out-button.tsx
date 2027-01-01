import { signOut } from "@/app/auth-actions";
import { LogOutIcon } from "@/components/icons";
import type { SessionRole } from "@/lib/session";

export function SignOutButton({ role, className = "" }: { role: SessionRole; className?: string }) {
  return (
    <form action={signOut.bind(null, role)} className={className}>
      <button
        type="submit"
        className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-full px-3 text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-9"
      >
        <LogOutIcon className="size-4.5 text-danger" />
        Keluar
      </button>
    </form>
  );
}
