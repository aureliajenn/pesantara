"use client";

import { useState, useTransition, type Ref } from "react";
import { redoDraft, reject } from "@/app/(sales)/chat/actions";
import { NoteForm } from "@/components/chat/note-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const REJECT_REASONS = ["Spam", "Sudah diurus lewat telepon"];

type DraftActionsProps = {
  customerId: string;
  primaryLabel: string;
  primaryDisabled?: boolean;
  // Return false when the draft changed and must be checked again.
  onPrimary: () => Promise<boolean> | void;
  editLabel: string;
  editButtonRef?: Ref<HTMLButtonElement>;
  onEdit: () => void;
  notePlaceholder: string;
};

export function DraftActions({
  customerId,
  primaryLabel,
  primaryDisabled,
  onPrimary,
  editLabel,
  editButtonRef,
  onEdit,
  notePlaceholder,
}: DraftActionsProps) {
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<"redo" | "reject" | null>(null);
  const [cancelled, setCancelled] = useState<"redo" | "reject" | null>(null);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);

  function run(action: () => Promise<boolean | void> | void) {
    setProblem(null);
    startTransition(async () => {
      try {
        if ((await action()) === false) setProblem("CHANGED");
      } catch {
        setProblem("FAILED");
      }
    });
  }

  function openForm(next: "redo" | "reject") {
    setProblem(null);
    setForm(next);
  }

  function cancelForm() {
    setCancelled(form);
    setForm(null);
  }

  return (
    <div className="sticky bottom-0 grid gap-3 border-t border-border-strong bg-surface p-3 lg:px-5">
      {problem && (
        <Alert tone="danger">
          {problem === "CHANGED"
            ? "Stok atau harga berubah. Periksa kembali kartu ini."
            : "Pilihan belum tersimpan. Coba lagi."}
        </Alert>
      )}
      {form === "redo" && (
        <NoteForm
          label="Catatan untuk AI"
          placeholder={notePlaceholder}
          submitLabel="Minta ulang"
          submitVariant="primary"
          pending={pending}
          onSubmit={(note) => run(() => redoDraft({ customerId, note }))}
          onCancel={cancelForm}
        />
      )}
      {form === "reject" && (
        <NoteForm
          label="Alasan menolak (wajib)"
          placeholder="Sudah diurus lewat telepon"
          quickNotes={REJECT_REASONS}
          submitLabel="Tolak & tutup"
          submitVariant="danger"
          pending={pending}
          onSubmit={(reason) => run(() => reject({ customerId, reason }))}
          onCancel={cancelForm}
        />
      )}
      {!form && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            className="grow basis-full xl:basis-auto"
            loading={pending}
            data-autofocus
            disabled={primaryDisabled}
            onClick={() => run(onPrimary)}
          >
            {primaryLabel}
          </Button>
          <Button
            ref={editButtonRef}
            className="flex-auto xl:flex-none"
            disabled={pending}
            onClick={onEdit}
          >
            {editLabel}
          </Button>
          <Button
            className="flex-auto xl:flex-none"
            autoFocus={cancelled === "redo"}
            disabled={pending}
            onClick={() => openForm("redo")}
          >
            Minta agent ulang
          </Button>
          <Button
            variant="danger"
            className="flex-auto xl:flex-none"
            autoFocus={cancelled === "reject"}
            disabled={pending}
            onClick={() => openForm("reject")}
          >
            Tolak &amp; tutup
          </Button>
        </div>
      )}
    </div>
  );
}
