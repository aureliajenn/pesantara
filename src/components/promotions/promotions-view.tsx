"use client";

import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { addPromotion, startSearch } from "@/app/(sales)/promosi/actions";
import { PlusIcon, SearchIcon } from "@/components/icons";
import { PageContent } from "@/components/layout/page-content";
import { PageHeader } from "@/components/layout/page-header";
import { ProductDetails } from "@/components/promotions/product-details";
import { ProductTable } from "@/components/promotions/product-table";
import { PromotionDetails } from "@/components/promotions/promotion-details";
import { PromotionForm } from "@/components/promotions/promotion-form";
import { PromotionTable } from "@/components/promotions/promotion-table";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { EmptyState } from "@/components/ui/states";
import { changeParams } from "@/lib/change-params";
import type {
  Promotion,
  PromotionProduct,
  PromotionSearch,
  PromotionShop,
  PromotionStatus,
} from "@/lib/types";

const GROUPS: { value: string; label: string; statuses: PromotionStatus[] }[] = [
  { value: "review", label: "Perlu disetujui", statuses: ["PROPOSED"] },
  { value: "waiting", label: "Menunggu jawaban", statuses: ["SEND_FAILED", "SENT"] },
  { value: "accepted", label: "Diterima", statuses: ["ACCEPTED", "USED"] },
  { value: "done", label: "Selesai", statuses: ["REJECTED_BY_SALES", "DECLINED", "EXPIRED"] },
];

const STATUS_ORDER = GROUPS.flatMap((group) => group.statuses);

type PromotionsViewProps = {
  promotions: Promotion[];
  shops: PromotionShop[];
  products: PromotionProduct[];
  search: PromotionSearch;
  validUntil: string;
};

export function PromotionsView({
  promotions,
  shops,
  products,
  search,
  validUntil,
}: PromotionsViewProps) {
  const params = useSearchParams();
  const [view, setView] = useState<"promotions" | "products">("promotions");
  const [group, setGroup] = useState("all");
  const [searchState, setSearchState] = useState<"idle" | "started" | "failed">("idle");
  const [starting, startTransition] = useTransition();

  const openPromotion = promotions.find(({ id }) => id === params.get("promosi"));
  const openProduct = products.find(({ sku }) => sku === params.get("barang"));
  const creating = params.get("buat");
  const searching = starting || search.running;

  const sorted = promotions.toSorted(
    (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
  );
  const inGroup = (value: string) =>
    sorted.filter(
      ({ status }) =>
        value === "all" || GROUPS.find((other) => other.value === value)?.statuses.includes(status),
    );
  const visible = inGroup(group);

  function findProposals() {
    startTransition(async () => {
      try {
        await startSearch();
        setSearchState("started");
      } catch {
        setSearchState("failed");
      }
    });
  }

  function open(id: string) {
    changeParams({ promosi: id, barang: null, buat: null });
  }

  return (
    <>
      <PageHeader
        title="Promosi"
        action={
          <div className="flex flex-wrap items-center gap-2 max-md:w-full">
            <FilterTabs
              label="Tampilan promosi"
              options={[
                { value: "promotions", label: "Per pelanggan" },
                { value: "products", label: "Per produk" },
              ]}
              value={view}
              onValueChange={setView}
              className="max-md:w-full max-md:*:flex-1"
            />
            <Button
              leadingIcon={<SearchIcon />}
              loading={searching}
              onClick={findProposals}
              className="max-md:flex-1"
            >
              Cari usulan
            </Button>
            <Button
              leadingIcon={<PlusIcon />}
              onClick={() => changeParams({ buat: "baru" })}
              className="max-md:flex-1"
            >
              Buat promosi
            </Button>
          </div>
        }
      />
      <PageContent>
        {search.running ? (
          <Alert>AI sedang mencocokkan stok lama dengan riwayat pembelian toko.</Alert>
        ) : searchState === "failed" ? (
          <Alert tone="danger">Pencarian belum dimulai. Periksa koneksi, lalu coba lagi.</Alert>
        ) : (
          searchState === "started" && (
            <Alert tone={search.foundCount ? "success" : "info"}>
              {search.foundCount
                ? `${search.foundCount} usulan baru siap dicek. Belum ada yang dikirim.`
                : "Belum ada usulan baru yang cocok. Toko yang masih punya chat terbuka dan barang yang baru dipromosikan dilewati."}
            </Alert>
          )
        )}
        {view === "promotions" && (
          <FilterTabs
            variant="chips"
            label="Saring status"
            options={[{ value: "all", label: "Semua" }, ...GROUPS].map(({ value, label }) => ({
              value,
              label,
              count: inGroup(value).length,
            }))}
            value={group}
            onValueChange={setGroup}
          />
        )}
        {view === "products" ? (
          <ProductTable
            products={products}
            promotions={promotions}
            onOpen={(sku) => changeParams({ barang: sku })}
          />
        ) : visible.length ? (
          <PromotionTable promotions={visible} onOpen={open} />
        ) : (
          <EmptyState
            title="Tidak ada promosi di sini"
            description="Cari usulan dari stok lama, atau buat promosi sendiri."
            action={
              group !== "all" && <Button onClick={() => setGroup("all")}>Tampilkan semua</Button>
            }
          />
        )}
      </PageContent>
      {creating ? (
        <PromotionForm
          title="Buat promosi"
          submitLabel="Lanjut ke pratinjau"
          shops={shops}
          products={products}
          initialItems={openProduct ? [{ sku: openProduct.sku, discountPercent: 10 }] : []}
          validUntil={validUntil}
          onSubmit={async (promotion) => {
            const result = await addPromotion(promotion);
            if ("problem" in result) return result.problem;
            setView("promotions");
            setGroup("all");
            open(result.id);
            return null;
          }}
          onBack={() => changeParams({ buat: null })}
          onClose={() => changeParams({ buat: null, barang: null })}
        />
      ) : openPromotion ? (
        <PromotionDetails
          key={openPromotion.id}
          promotion={openPromotion}
          shops={shops}
          products={products}
          validUntil={validUntil}
          onClose={() => changeParams({ promosi: null })}
        />
      ) : (
        openProduct && (
          <ProductDetails
            product={openProduct}
            promotions={sorted.filter(({ items }) =>
              items.some(({ sku }) => sku === openProduct.sku),
            )}
            onOpenPromotion={open}
            onCreate={() => changeParams({ buat: "baru" })}
            onClose={() => changeParams({ barang: null })}
          />
        )
      )}
    </>
  );
}
