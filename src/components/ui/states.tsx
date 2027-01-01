import type { ReactNode } from "react";

type StateProps = {
  title: string;
  description?: string;
  image?: ReactNode;
  action?: ReactNode;
  className?: string;
};

const LAYOUT = "grid justify-items-center gap-2 px-6 py-12 text-center";

export function EmptyState({ title, description, image, action, className = "" }: StateProps) {
  return (
    <div className={`${LAYOUT} ${className}`}>
      {image}
      <p className="text-heading font-semibold">{title}</p>
      {description && <p className="max-w-[46ch] text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ title, description, image, action, className = "" }: StateProps) {
  return (
    <div role="alert" className={`${LAYOUT} ${className}`}>
      {image}
      <p className="text-heading font-semibold text-danger">{title}</p>
      {description && <p className="max-w-[46ch] text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function LoadingState({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div role="status" className={`grid gap-3 ${className}`}>
      <p className="text-muted">{label}</p>
      <div className="grid animate-pulse gap-3" aria-hidden="true">
        <div className="h-3.5 w-4/5 rounded-lg bg-border" />
        <div className="h-3.5 w-3/5 rounded-lg bg-border" />
        <div className="h-3.5 w-2/3 rounded-lg bg-border" />
      </div>
    </div>
  );
}
