import { PromotionStatusText } from "@/components/promotions/promotion-status";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { formatDayAndMonth, formatRupiah } from "@/lib/format";
import type { Promotion } from "@/lib/types";

type PromotionTableProps = { promotions: Promotion[]; onOpen: (id: string) => void };

export function PromotionTable({ promotions, onOpen }: PromotionTableProps) {
  return (
    <DataTable
      label="Daftar promosi"
      rows={promotions}
      rowKey={(promotion) => promotion.id}
      columns={[
        {
          key: "shop",
          header: "Toko",
          cell: (promotion) => <span className="font-semibold">{promotion.customerName}</span>,
        },
        {
          key: "items",
          header: "Barang",
          width: "26%",
          cell: ({ items }) =>
            items.map((item) => (
              <p key={item.sku}>
                {item.itemName}
                <span className="block text-small text-muted">
                  {item.onHand} buah, {item.daysInWarehouse} hari di gudang
                </span>
              </p>
            )),
        },
        {
          key: "discount",
          header: "Diskon",
          cell: ({ items }) =>
            items.map((item) => (
              <p key={item.sku} className="font-semibold">
                {item.discountPercent}%
                <span className="block text-small font-normal text-muted">
                  Jadi {formatRupiah(item.offerPrice)}
                </span>
              </p>
            )),
        },
        {
          key: "until",
          header: "Masa berlaku",
          cell: ({ validUntil, status }) =>
            validUntil
              ? `Sampai ${formatDayAndMonth(validUntil)}`
              : status === "REJECTED_BY_SALES"
                ? "Tidak berlaku"
                : "7 hari setelah dikirim",
        },
        {
          key: "status",
          header: "Status",
          cell: (promotion) => <PromotionStatusText status={promotion.status} />,
        },
        {
          key: "action",
          header: "Tindakan",
          align: "end",
          actions: true,
          cell: ({ id, status, customerName, items }) => (
            <Button
              className="w-full md:w-auto"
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
