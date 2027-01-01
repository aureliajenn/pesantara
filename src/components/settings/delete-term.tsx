"use client";

import { useState, useTransition } from "react";
import { deleteLearnedTerm } from "@/app/(sales)/pengaturan/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { LearnedTerm } from "@/lib/types";

type DeleteTermProps = {
  term: LearnedTerm;
  onDeleted: (message: string) => void;
  onClose: () => void;
};

export function DeleteTerm({ term, onDeleted, onClose }: DeleteTermProps) {
  const [failed, setFailed] = useState(false);
  const [deleting, startDeleting] = useTransition();

  function remove() {
    setFailed(false);
    startDeleting(async () => {
      try {
        await deleteLearnedTerm(term.id);
        onDeleted(`Istilah “${term.term}” dihapus.`);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Hapus istilah ini?"
      footer={
        <>
          <Button disabled={deleting} onClick={onClose}>
            Batal
          </Button>
          <Button variant="danger" loading={deleting} onClick={remove}>
            Hapus istilah
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        {failed && (
          <Alert tone="danger">Belum terhapus. Periksa koneksi, lalu coba lagi.</Alert>
        )}
        <p>
          <span className="font-semibold">“{term.term}”</span> dari {term.customerName}, artinya{" "}
          {term.productName}.
        </p>
      </div>
    </Modal>
  );
}
