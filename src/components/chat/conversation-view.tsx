"use client";

import { useRef, useState } from "react";
import { Conversation } from "@/components/chat/conversation";
import { ConversationHeader } from "@/components/chat/conversation-header";
import { OrderHistory } from "@/components/chat/order-history";
import { ProcessSteps } from "@/components/chat/process-steps";
import { PROCESS_PANEL_ID, ProcessPanelContext } from "@/components/chat/process-toggle";
import { SidePanel } from "@/components/chat/side-panel";
import { OrderIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { Conversation as ConversationData } from "@/lib/types";

const HISTORY_PANEL_ID = "history-panel";

export function ConversationView({ conversation }: { conversation: ConversationData }) {
  const [panel, setPanel] = useState<"process" | "history" | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const historyButtonRef = useRef<HTMLButtonElement>(null);

  function toggle(next: "process" | "history") {
    setPanel((current) => (current === next ? null : next));
  }

  function closePanel() {
    const processButton =
      columnRef.current?.querySelector<HTMLElement>("[data-process-toggle]") ?? null;
    const opener = panel === "history" ? historyButtonRef.current : processButton;
    setPanel(null);
    // On phones the column is hidden until the panel is gone.
    requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
  }

  return (
    <ProcessPanelContext value={{ open: panel === "process", toggle: () => toggle("process") }}>
      <div className="relative flex min-h-0 flex-1">
        <div
          ref={columnRef}
          className={`flex min-w-0 flex-1 flex-col ${panel ? "max-md:invisible" : ""}`}
        >
          <ConversationHeader
            title={conversation.customerName}
            detail={`Potongan ${conversation.discountPercent}%`}
            action={
              <Button
                ref={historyButtonRef}
                leadingIcon={<OrderIcon />}
                aria-expanded={panel === "history"}
                aria-controls={panel === "history" ? HISTORY_PANEL_ID : undefined}
                onClick={() => toggle("history")}
              >
                Riwayat ({conversation.pastOrders.length})
              </Button>
            }
          />
          <Conversation conversation={conversation} />
        </div>
        {panel === "process" && (
          <SidePanel
            key="process"
            id={PROCESS_PANEL_ID}
            title="Proses di sistem"
            onClose={closePanel}
          >
            <ProcessSteps steps={conversation.steps} status={conversation.status} />
          </SidePanel>
        )}
        {panel === "history" && (
          <SidePanel
            key="history"
            id={HISTORY_PANEL_ID}
            title="Riwayat pesanan"
            onClose={closePanel}
          >
            <OrderHistory orders={conversation.pastOrders} />
          </SidePanel>
        )}
      </div>
    </ProcessPanelContext>
  );
}
