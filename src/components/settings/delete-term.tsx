"use client";

import { useState, useTransition } from "react";
import { deleteLearnedTerm } from "@/app/(sales)/pengaturan/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DetailList } from "@/components/ui/detail-list";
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
      <div className="grid gap-5">
        {failed && <Alert tone="danger">Belum terhapus. Periksa koneksi, lalu coba lagi.</Alert>}
        <DetailList
          items={[
            { label: "Istilah", value: term.term },
            { label: "Artinya", value: term.productName },
            { label: "Toko", value: term.customerName },
          ]}
        />
        <p className="text-foreground-soft">
          Setelah dihapus, AI akan bertanya lagi kalau toko ini menulis istilah tersebut. Pesanan
          lama tidak berubah.
        </p>
      </div>
    </Modal>
  );
}
