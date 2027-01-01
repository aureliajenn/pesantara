import { CheckIcon } from "@/components/icons";

// A torn edge, so the draft looks like a paper note.
const TORN_EDGE =
  "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%";

const LINES = [
  {
    words: "sprei bunga biru 20, yang melati",
    item: "20 × Sprei Melati Biru King",
    amount: "Rp4.000.000",
    stock: "25 buah tersedia",
  },
  {
    words: "bedcover senja king 10",
    item: "10 × Bedcover Senja King",
    amount: "Rp3.500.000",
    stock: "30 buah tersedia",
  },
];

export function ExampleOrder({ detailed = false }: { detailed?: boolean }) {
  return (
    <div
      role="img"
      aria-label={`Contoh draf pesanan Toko Mawar${detailed ? ", dengan sebutan barang, stok, dan tawaran stok lama" : ""}. Totalnya Rp7.050.000.`}
      className="w-full drop-shadow-xl"
    >
      <div
        className="rounded-t-3xl bg-surface p-6 pb-10 text-sm"
        style={{ mask: TORN_EDGE, WebkitMask: TORN_EDGE }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-dashed border-border-input pb-4">
          <span className="text-lg font-semibold">Toko Mawar</span>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-link">
            Draf pesanan
          </span>
        </div>
        {LINES.map(({ words, item, amount, stock }) => (
          <div key={item} className="border-b border-border py-3">
            {detailed && (
              <span className="mb-2 inline-block rounded-xl rounded-bl-[5px] bg-primary-soft px-3 py-1 text-xs text-link">
                “{words}”
              </span>
            )}
            <span className="flex justify-between gap-4 font-medium">
              <span>{detailed ? item : item.replace(" King", "")}</span>
              <span>{amount}</span>
            </span>
            {detailed && (
              <span className="mt-1 flex items-center gap-1 text-xs font-medium text-success">
                <CheckIcon className="size-3.5" />
                {stock}
              </span>
            )}
          </div>
        ))}
        {detailed && (
          <div className="mt-4 rounded-2xl bg-warning-soft px-4 py-3 text-warning">
            <span className="block font-semibold text-foreground">Tawaran stok lama</span>
            Sprei Laut Biru Queen, diskon 10%
          </div>
        )}
        <div className="flex justify-between gap-4 py-3">
          <span>Potongan 6%</span>
          <span>−Rp450.000</span>
        </div>
        <div className="flex justify-between gap-4 border-t border-dashed border-border-input pt-4 text-lg font-bold">
          <span>Total</span>
          <span>Rp7.050.000</span>
        </div>
      </div>
    </div>
  );
}
