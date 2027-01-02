import type { ProcessStep } from "@/lib/types";

const TOOLS: Record<string, { title: string; actor: string }> = {
  plan: { title: "Menentukan langkah", actor: "Koordinator (AI)" },
  read_order: { title: "Membaca chat", actor: "Pembaca Pesanan (AI)" },
  check_stock_and_price: {
    title: "Menghitung stok dan harga",
    actor: "Perhitungan sistem, tanpa AI",
  },
  find_offers: { title: "Mencari tawaran stok lama", actor: "Pencari Stok Lama (AI)" },
  propose_order: { title: "Menyiapkan draf pesanan", actor: "Koordinator (AI)" },
  propose_question: { title: "Menyiapkan draf pertanyaan", actor: "Koordinator (AI)" },
  get_facts: { title: "Mengambil data dari sistem", actor: "Sistem, tanpa AI" },
  draft_reply: { title: "Menyiapkan draf jawaban", actor: "Koordinator (AI)" },
  mark_manual: { title: "Menandai untuk sales", actor: "Koordinator (AI)" },
  get_old_stock_candidates: { title: "Mencari stok lama", actor: "Sistem, tanpa AI" },
  get_purchase_history: { title: "Membaca riwayat pembelian", actor: "Sistem, tanpa AI" },
  propose_promotion: { title: "Menyiapkan usulan promosi", actor: "Pencari Stok Lama (AI)" },
  send_promotion: { title: "Mengirim promosi", actor: "Sistem, setelah disetujui" },
  lock_stock: { title: "Menyisihkan stok", actor: "Sistem, setelah disetujui" },
  create_sales_order: { title: "Membuat pesanan", actor: "Sistem, setelah disetujui" },
  change_sales_order: { title: "Menyimpan perubahan pesanan", actor: "Sistem, setelah disetujui" },
  send_chat_reply: { title: "Mengirim balasan", actor: "Sistem, setelah disetujui" },
};

// [tool, duration in ms, result, failed]
export type ToolCall = [tool: keyof typeof TOOLS & string, ms: number, result: string, failed?: true];

export function toolStep([tool, durationMs, detail, failed]: ToolCall, at: number): ProcessStep {
  return {
    id: `${tool}-${at}`,
    ...TOOLS[tool],
    tool,
    detail,
    durationMs,
    failed: failed ?? false,
    at: new Date(at).toISOString(),
  };
}

export function salesStep(title: string, detail: string, salesName: string): ProcessStep {
  const at = Date.now();
  return {
    id: `sales-${at}-${title}`,
    title,
    actor: salesName,
    tool: null,
    detail,
    durationMs: null,
    failed: false,
    at: new Date(at).toISOString(),
  };
}

// Spreads the calls over the working time so they appear one by one.
export function timedSteps(calls: ToolCall[], startedAt: number, workMs: number): ProcessStep[] {
  const total = calls.reduce((sum, call) => sum + call[1], 0);
  let elapsed = 0;
  return calls.map((call) => {
    elapsed += call[1];
    return toolStep(call, Math.round(startedAt + (elapsed / total) * workMs));
  });
}
