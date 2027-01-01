"use client";

import { createContext, useContext } from "react";
import { Button } from "@/components/ui/button";

export const PROCESS_PANEL_ID = "process-panel";

type ProcessPanel = { open: boolean; toggle: () => void };

export const ProcessPanelContext = createContext<ProcessPanel | null>(null);

export function ProcessToggle() {
  const panel = useContext(ProcessPanelContext);
  if (!panel) return null;

  return (
    <Button
      variant="ghost"
      data-process-toggle
      aria-expanded={panel.open}
      aria-controls={panel.open ? PROCESS_PANEL_ID : undefined}
      onClick={panel.toggle}
    >
      {panel.open ? "Tutup proses" : "Lihat proses"}
    </Button>
  );
}
