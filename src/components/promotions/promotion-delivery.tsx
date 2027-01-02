import { CheckIcon, ClockIcon } from "@/components/icons";
import type { DeliveryStatus } from "@/lib/types";

const STEPS: { status: DeliveryStatus; done: string; current: string }[] = [
  { status: "PENDING", done: "Mengirim", current: "Mengirim…" },
  { status: "SENT", done: "Terkirim", current: "Terkirim, belum dibaca" },
  { status: "READ", done: "Dibaca", current: "Dibaca" },
];

export function PromotionDelivery({ status }: { status: DeliveryStatus }) {
  const reached = STEPS.findIndex((step) => step.status === status);

  return (
    <div role="status" className="grid grid-cols-1 gap-2">
      <h3 className="text-small font-semibold text-muted">Status pengiriman</h3>
      <ol className="flex flex-wrap gap-x-3 gap-y-2 md:gap-x-5">
        {STEPS.map(({ status: step, done, current }, index) => {
          const isDone = index < reached || (index === reached && step !== "PENDING");
          const Icon = isDone ? CheckIcon : ClockIcon;
          return (
            <li
              key={step}
              className={`flex items-center gap-2 ${index <= reached ? "font-semibold" : "text-muted"}`}
            >
              <Icon className={`size-4 ${index <= reached ? "text-success" : ""}`} />
              {index === reached ? current : done}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
