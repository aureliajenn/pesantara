import { PromotionStatusText } from "@/components/promotions/promotion-status";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { formatRupiah, formatShortDate } from "@/lib/format";
import type { Promotion, PromotionItem } from "@/lib/types";

type PromotionTableProps = { promotions: Promotion[]; onOpen: (id: string) => void };

// One value, or the lowest and highest when a promotion has several items.
function range(
  items: PromotionItem[],
  valueOf: (item: PromotionItem) => number,
  format = String as (value: number) => string,
) {
  const values = items.map(valueOf);
  const low = Math.min(...values);
  const high = Math.max(...values);
  return low === high ? format(low) : `${format(low)}–${format(high)}`;
}

function validity({ validUntil, status }: Promotion) {
  if (validUntil) return `Sampai ${formatShortDate(validUntil)}`;
  return status === "REJECTED_BY_SALES" ? "Tidak berlaku" : "7 hari sejak dikirim";
}

export function PromotionTable({ promotions, onOpen }: PromotionTableProps) {
  return (
    <DataTable
      label="Daftar promosi"
      rows={promotions}
      rowKey={(promotion) => promotion.id}
      columns={[
        {
          key: "shop",
          header: "Pelanggan",
          width: "8%",
          cell: (promotion) => <span className="font-semibold">{promotion.customerName}</span>,
        },
        {
          key: "items",
          header: "Produk",
          width: "13%",
          cell: ({ items }) => (
            <>
              <span className="block lg:max-[1401px]:min-w-35">{items[0].itemName}</span>
              <span className="text-small text-muted">
                {items.length > 1 ? `dan ${items.length - 1} barang lain` : items[0].sku}
              </span>
            </>
          ),
        },
        {
          key: "price",
          header: "Harga satuan",
          align: "end",
          cell: ({ items }) => range(items, (item) => item.unitPrice, formatRupiah),
        },
        {
          key: "stock",
          header: "Stok di gudang",
          align: "end",
          cell: ({ items }) => (
            <span className="lg:whitespace-nowrap">{range(items, (item) => item.onHand)} buah</span>
          ),
        },
        {
          key: "age",
          header: "Lama mengendap",
          align: "end",
          cell: ({ items }) => `${range(items, (item) => item.daysInWarehouse)} hari`,
        },
        {
          key: "discount",
          header: "Diskon",
          cell: ({ items }) => (
            <>
              <span className="block font-semibold text-danger">
                {range(items, (item) => item.discountPercent)}%
              </span>
              <span className="text-small text-muted">
                Jadi&nbsp;{range(items, (item) => item.offerPrice, formatRupiah)}
              </span>
            </>
          ),
        },
        {
          key: "reason",
          header: "Alasan",
          width: "14%",
          wideOnly: true,
          cell: ({ reason }) => reason,
        },
        {
          key: "until",
          header: "Masa berlaku",
          width: "10%",
          wideOnly: true,
          cell: validity,
        },
        {
          key: "status",
          header: "Status",
          cell: (promotion) => <PromotionStatusText status={promotion.status} />,
        },
        {
          key: "action",
          header: "Aksi",
          width: "13.5%",
          actions: true,
          cell: ({ id, status, customerName, items }) => (
            <Button
              variant={status === "PROPOSED" ? "soft" : "secondary"}
              className="w-full lg:px-3!"
              aria-label={`${status === "PROPOSED" ? "Cek usulan" : "Lihat rincian"} ${items[0].itemName} untuk ${customerName}`}
              onClick={() => onOpen(id)}
            >
              {status === "PROPOSED" ? "Cek usulan" : "Lihat rincian"}
            </Button>
          ),
        },
      ]}
    />
  );
}
