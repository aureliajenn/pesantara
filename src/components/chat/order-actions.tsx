"use client";

import { useRef, useState, useTransition, type FormEvent, type Ref } from "react";
import { approve, reject } from "@/app/(sales)/chat/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { formatRupiah } from "@/lib/format";
import type { OrderCard } from "@/lib/types";

const QUICK_REASONS = ["Spam", "Sudah diurus lewat telepon"];

type OrderActionsProps = {
  card: OrderCard;
  customerId: string;
  rememberTerm: boolean;
  editButtonRef: Ref<HTMLButtonElement>;
  onEdit: () => void;
};

export function OrderActions({
  card,
  customerId,
  rememberTerm,
  editButtonRef,
  onEdit,
}: OrderActionsProps) {
  const [pending, startTransition] = useTransition();
  const [rejecting, setRejecting] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);
  const reasonRef = useRef<HTMLInputElement>(null);
  const unavailable = card.lines.some((line) => line.quantity < 1);

  function handleApprove() {
    setProblem(null);
    startTransition(async () => {
      try {
        const approved = await approve({ customerId, revision: card.revision, rememberTerm });
        if (!approved) setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function handleReject(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim()) return;
    setProblem(null);
    startTransition(async () => {
      try {
        await reject({ customerId, reason });
      } catch {
        setProblem("FAILED");
      }
    });
  }

  return (
    <div className="sticky bottom-0 grid gap-3 border-t border-border-strong bg-surface p-3 lg:px-5">
      {problem && (
        <Alert tone="danger">
          {problem === "CHANGED"
            ? "Stok atau harga berubah. Periksa kembali kartu ini."
            : "Keputusan belum tersimpan. Coba lagi."}
        </Alert>
      )}
      {rejecting ? (
        <form onSubmit={handleReject} className="grid gap-3">
          <TextField
            ref={reasonRef}
            label="Alasan menolak (wajib)"
            placeholder="Sudah diurus lewat telepon"
            maxLength={200}
            autoFocus
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <div role="group" aria-label="Alasan cepat" className="flex flex-wrap gap-2">
            {QUICK_REASONS.map((text) => (
              <Button
                key={text}
                onClick={() => {
                  setReason(text);
                  reasonRef.current?.focus();
                }}
              >
                {text}
              </Button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={pending}
              onClick={() => {
                setRejecting(false);
                setCancelled(true);
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="danger"
              className="flex-1"
              loading={pending}
              disabled={!reason.trim()}
            >
              Tolak &amp; tutup
            </Button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Button
            variant="primary"
            className="col-span-2 md:col-span-1"
            loading={pending}
            disabled={unavailable}
            onClick={handleApprove}
          >
            Setujui pesanan, {formatRupiah(card.total)}
          </Button>
          <Button ref={editButtonRef} disabled={pending} onClick={onEdit}>
            Ubah pesanan
          </Button>
          <Button
            variant="danger"
            autoFocus={cancelled}
            disabled={pending}
            onClick={() => {
              setProblem(null);
              setRejecting(true);
            }}
          >
            Tolak &amp; tutup
          </Button>
        </div>
      )}
    </div>
  );
}
