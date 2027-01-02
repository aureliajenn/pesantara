import Link from "next/link";
import { formatRupiah, formatShortDate } from "@/lib/format";
import type { Customer } from "@/lib/types";

const HEAD = "pb-2 text-left text-small font-semibold text-table-head";
// On small screens each cell shows its column name.
const CELL =
  "grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3 before:text-small before:text-muted before:content-[attr(data-label)] md:table-cell md:border-t md:border-border md:py-3 md:pr-4 md:align-top md:before:content-none";

export function PurchaseHistory({ orders }: { orders: Customer["orders"] }) {
  if (!orders.length) return <p className="text-muted">Belum ada pembelian.</p>;

  return (
    <table role="table" aria-label="Riwayat pembelian" className="block w-full md:table">
      <thead role="rowgroup" className="hidden md:table-header-group">
        <tr role="row">
          <th role="columnheader" scope="col" className={HEAD}>
            Tanggal
          </th>
          <th role="columnheader" scope="col" className={HEAD}>
            Nomor
          </th>
          <th role="columnheader" scope="col" className={HEAD}>
            Barang
          </th>
          <th role="columnheader" scope="col" className={`${HEAD} text-right!`}>
            Total
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block divide-y divide-border md:table-row-group">
        {orders.map(({ orderNumber, orderedAt, lines, total }) => (
          <tr key={orderNumber} role="row" className="grid gap-2 py-3 md:table-row">
            <td role="cell" data-label="Tanggal" className={CELL}>
              {formatShortDate(orderedAt)}
            </td>
            <td role="cell" data-label="Nomor pesanan" className={CELL}>
              <Link
                href={`/pesanan?nomor=${orderNumber}`}
                className="w-fit rounded hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {orderNumber}
              </Link>
            </td>
            <td role="cell" data-label="Barang" className={CELL}>
              <ul>
                {lines.map(({ sku, quantity, itemName }) => (
                  <li key={sku}>
                    {quantity} × {itemName}
                  </li>
                ))}
              </ul>
            </td>
            <td
              role="cell"
              data-label="Total"
              className={`${CELL} font-semibold before:font-normal md:pr-0! md:text-right`}
            >
              {formatRupiah(total)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
