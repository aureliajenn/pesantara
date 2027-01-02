"use client";

import { useState, useTransition, type Ref } from "react";
import { redoDraft, reject } from "@/app/(sales)/chat/actions";
import { NoteForm } from "@/components/chat/note-form";
import { useNotice } from "@/components/layout/notice";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const REJECT_REASONS = ["Spam", "Sudah diurus lewat telepon"];

type Action = {
  label: string;
  // Return false when the draft changed and must be checked again.
  onClick: () => Promise<boolean | void> | void;
};

type DraftActionsProps = {
  customerId: string;
  primary?: Action & { disabled?: boolean };
  secondary?: Action;
  edit?: { label: string; onClick: () => void };
  editButtonRef?: Ref<HTMLButtonElement>;
  // Leave out when there is no draft the agent can redo.
  notePlaceholder?: string;
};

export function DraftActions({
  customerId,
  primary,
  secondary,
  edit,
  editButtonRef,
  notePlaceholder,
}: DraftActionsProps) {
  const { showNotice } = useNotice();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<"redo" | "reject" | null>(null);
  const [cancelled, setCancelled] = useState<"redo" | "reject" | null>(null);
  const [problem, setProblem] = useState<"CHANGED" | "FAILED" | null>(null);

  function run(action: Action["onClick"]) {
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
    <div className="sticky bottom-0 grid gap-3 border-t border-border-strong bg-surface px-4 pt-3 pb-4 lg:px-5">
      {problem && (
        <Alert tone="danger">
          {problem === "CHANGED"
            ? "Pesanan, stok, atau harga berubah. Periksa kembali kartu ini."
            : "Pilihan belum tersimpan. Coba lagi."}
        </Alert>
      )}
      {form === "redo" && (
        <NoteForm
          label="Catatan untuk AI"
          placeholder={notePlaceholder ?? ""}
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
          onSubmit={(reason) =>
            run(async () => {
              await reject({ customerId, reason });
              showNotice("Chat ditutup.");
            })
          }
          onCancel={cancelForm}
        />
      )}
      {!form && (
        <div className="flex flex-wrap justify-end gap-2">
          {primary && (
            <Button
              variant="primary"
              className="basis-full"
              loading={pending}
              data-autofocus
              disabled={primary.disabled}
              onClick={() => run(primary.onClick)}
            >
              {primary.label}
            </Button>
          )}
          {secondary && (
            <Button className="flex-auto" disabled={pending} onClick={() => run(secondary.onClick)}>
              {secondary.label}
            </Button>
          )}
          {edit && (
            <Button
              ref={editButtonRef}
              className="flex-auto"
              disabled={pending}
              onClick={edit.onClick}
            >
              {edit.label}
            </Button>
          )}
          {notePlaceholder && (
            <Button
              className="flex-auto"
              autoFocus={cancelled === "redo"}
              disabled={pending}
              onClick={() => openForm("redo")}
            >
              Minta agent ulang
            </Button>
          )}
          <Button
            variant="danger"
            className="flex-auto"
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
