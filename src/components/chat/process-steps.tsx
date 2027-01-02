import { CheckIcon, ErrorIcon, LoaderIcon } from "@/components/icons";
import { formatClock, formatDuration } from "@/lib/format";
import type { ProcessStep, RequestStatus } from "@/lib/types";

const CURRENT: Partial<Record<RequestStatus, string>> = {
  PROCESSING: "Sedang diproses…",
  WAITING_APPROVAL: "Menunggu Anda cek",
  WAITING_CUSTOMER: "Menunggu balasan pelanggan",
  FAILED: "Berhenti sebelum selesai",
};

type ProcessStepsProps = { steps: ProcessStep[]; status?: RequestStatus };

export function ProcessSteps({ steps, status }: ProcessStepsProps) {
  const toolSteps = steps.filter((step) => step.tool);

  return (
    <div className="grid grid-cols-1 gap-4">
      <ol className="grid grid-cols-1 gap-4">
        {steps.map((step) => (
          <li key={step.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2">
            {step.failed ? (
              <ErrorIcon className="mt-0.5 size-4.5 text-danger" />
            ) : (
              <CheckIcon className="mt-0.5 size-4.5 text-success" />
            )}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold">
                  {step.title}
                  {step.failed && <span className="text-danger">, gagal</span>}
                </p>
                <time dateTime={step.at} className="shrink-0 text-small text-muted">
                  {formatClock(step.at)}
                </time>
              </div>
              <p className="wrap-anywhere text-foreground-soft">{step.detail}</p>
              <p className="text-small text-muted">{step.actor}</p>
            </div>
          </li>
        ))}
      </ol>
      {status && CURRENT[status] && (
        <p className="flex items-center gap-2 rounded-xl bg-neutral-soft px-4 py-3 font-semibold">
          {status === "PROCESSING" && <LoaderIcon className="size-4.5 animate-spin" />}
          {CURRENT[status]}
        </p>
      )}
      {toolSteps.length > 0 && (
        <details className="border-t border-border pt-2">
          <summary className="flex min-h-11 w-fit cursor-pointer items-center font-medium text-link focus-visible:outline-2 focus-visible:outline-primary lg:min-h-9">
            Detail teknis
          </summary>
          <dl className="grid gap-2 pt-1 text-small">
            {toolSteps.map((step) => (
              <div key={step.id} className="flex justify-between gap-3">
                <dt className="wrap-anywhere">{step.tool}</dt>
                <dd className="shrink-0 text-muted">
                  {step.durationMs !== null && formatDuration(step.durationMs)}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}
