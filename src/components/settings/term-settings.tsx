"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EditIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { DeleteTerm } from "@/components/settings/delete-term";
import { TermForm } from "@/components/settings/term-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { SearchField } from "@/components/ui/search-field";
import { EmptyState } from "@/components/ui/states";
import { formatDate } from "@/lib/format";
import type { LearnedTerm } from "@/lib/types";

const SOURCES = { LEARNED: "Dari pesanan", MANUAL: "Ditambah sales" };

export type TermChoices = {
  products: string[];
  shops: { id: string; name: string }[];
};

export function TermSettings({ terms, choices }: { terms: LearnedTerm[]; choices: TermChoices }) {
  const params = useSearchParams();
  const [search, setSearch] = useState(() => params.get("cari") ?? "");
  const [editing, setEditing] = useState<LearnedTerm | "NEW" | null>(null);
  const [deleting, setDeleting] = useState<LearnedTerm | null>(null);
  const [notice, setNotice] = useState("");

  const words = search.trim().toLowerCase().split(/\s+/);
  const visible = terms.filter(({ term, productName, customerName }) =>
    words.every((word) => `${term} ${productName} ${customerName}`.toLowerCase().includes(word)),
  );

  function finish(message: string) {
    setNotice(message);
    setEditing(null);
    setDeleting(null);
  }

  return (
    <>
      {notice && <Alert tone="success">{notice}</Alert>}
      <div className="flex flex-wrap gap-3">
        <SearchField
          label="Cari istilah, barang, atau toko"
          value={search}
          onValueChange={setSearch}
          className="grow basis-60"
        />
        <Button
          variant="primary"
          leadingIcon={<PlusIcon />}
          onClick={() => {
            setNotice("");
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
              width: "22%",
              cell: ({ term }) => <span className="font-semibold wrap-anywhere">{term}</span>,
            },
            {
              key: "product",
              header: "Artinya",
              width: "24%",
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
              key: "saved",
              header: "Disimpan",
              cell: ({ source, savedAt }) => (
                <>
                  <span className="block">{formatDate(savedAt)}</span>
                  <span className="text-small text-muted">{SOURCES[source]}</span>
                </>
              ),
            },
            {
              key: "action",
              header: "Tindakan",
              align: "end",
              actions: true,
              cell: (term) => (
                <div className="flex gap-2 md:justify-end">
                  <Button
                    className="grow md:grow-0"
                    leadingIcon={<EditIcon />}
                    aria-label={`Ubah istilah ${term.term}, ${term.customerName}`}
                    onClick={() => {
                      setNotice("");
                      setEditing(term);
                    }}
                  >
                    Ubah
                  </Button>
                  <Button
                    className="grow md:grow-0"
                    leadingIcon={<TrashIcon />}
                    aria-label={`Hapus istilah ${term.term}, ${term.customerName}`}
                    onClick={() => {
                      setNotice("");
                      setDeleting(term);
                    }}
                  >
                    Hapus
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
