"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EditIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { useNotice } from "@/components/layout/notice";
import { DeleteTerm } from "@/components/settings/delete-term";
import { TermForm } from "@/components/settings/term-form";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import { formatShortDate } from "@/lib/format";
import type { LearnedTerm } from "@/lib/types";

const SOURCES = { LEARNED: "Dipelajari AI", MANUAL: "Ditambah manual" };

export type TermChoices = {
  products: string[];
  shops: { id: string; name: string }[];
};

export function TermSettings({ terms, choices }: { terms: LearnedTerm[]; choices: TermChoices }) {
  const params = useSearchParams();
  const [search, setSearch] = useState(() => params.get("cari") ?? "");
  const [editing, setEditing] = useState<LearnedTerm | "NEW" | null>(null);
  const [deleting, setDeleting] = useState<LearnedTerm | null>(null);
  const { showNotice, hideNotice } = useNotice();

  const words = search.trim().toLowerCase().split(/\s+/);
  const visible = terms.filter(({ term, productName, customerName }) =>
    words.every((word) => `${term} ${productName} ${customerName}`.toLowerCase().includes(word)),
  );

  function finish(message: string) {
    showNotice(message);
    setEditing(null);
    setDeleting(null);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField
          label="Cari istilah, arti, atau toko"
          value={search}
          onValueChange={setSearch}
          className="grow max-md:basis-full md:max-w-95"
        />
        <Button
          variant="primary"
          leadingIcon={<PlusIcon />}
          onClick={() => {
            hideNotice();
            setEditing("NEW");
          }}
        >
          Tambah istilah
        </Button>
      </div>
      <p role="status" className="sr-only">
        {visible.length} istilah ditampilkan
      </p>
      {visible.length > 0 && (
        <DataTable
          label="Istilah toko"
          rows={visible}
          rowKey={({ id }) => id}
          columns={[
            {
              key: "term",
              header: "Istilah",
              width: "16%",
              cell: ({ term }) => <span className="font-semibold wrap-anywhere">{term}</span>,
            },
            {
              key: "product",
              header: "Artinya",
              width: "21%",
              cell: ({ productName, inStock }) => (
                <>
                  <span className="block wrap-anywhere">{productName}</span>
                  {!inStock && (
                    <span className="text-small text-warning">Barangnya belum ada di Stok</span>
                  )}
                </>
              ),
            },
            { key: "shop", header: "Toko", cell: ({ customerName }) => customerName },
            {
              key: "source",
              header: "Asal",
              width: "16%",
              cell: ({ source }) => SOURCES[source],
            },
            {
              key: "saved",
              header: "Disimpan",
              width: "15%",
              cell: ({ savedAt }) => formatShortDate(savedAt),
            },
            {
              key: "action",
              header: "Aksi",
              actions: true,
              cell: (term) => (
                <div className="flex gap-2">
                  <Button
                    iconOnly
                    className="text-primary! lg:size-9"
                    aria-label={`Ubah istilah ${term.term}, ${term.customerName}`}
                    onClick={() => {
                      hideNotice();
                      setEditing(term);
                    }}
                  >
                    <EditIcon />
                  </Button>
                  <Button
                    iconOnly
                    variant="danger"
                    className="lg:size-9"
                    aria-label={`Hapus istilah ${term.term}, ${term.customerName}`}
                    onClick={() => {
                      hideNotice();
                      setDeleting(term);
                    }}
                  >
                    <TrashIcon />
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}
      {!terms.length && (
        <EmptyState
          title="Belum ada istilah"
          description="Nyalakan pilihan Ingat saat menyetujui pesanan, atau tambahkan istilah sendiri."
        />
      )}
      {terms.length > 0 && !visible.length && (
        <EmptyState
          title="Istilah tidak ditemukan"
          action={<Button onClick={() => setSearch("")}>Tampilkan semua istilah</Button>}
        />
      )}
      {editing && (
        <TermForm
          term={editing === "NEW" ? null : editing}
          terms={terms}
          choices={choices}
          onSaved={finish}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <DeleteTerm term={deleting} onDeleted={finish} onClose={() => setDeleting(null)} />
      )}
    </>
  );
}
