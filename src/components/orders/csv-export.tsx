"use client";

import { useNotice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ordersToCsv } from "@/lib/order-csv";
import type { Order } from "@/lib/types";

type CsvExportProps = {
  orders: Order[];
  // Ends the file name, such as an order number or a date.
  name: string;
  backLabel: string;
  onBack: () => void;
  onClose: () => void;
};

export function CsvExport({ orders, name, backLabel, onBack, onClose }: CsvExportProps) {
  const { showNotice } = useNotice();
  const fileName = `pesanan-${name}.csv`;
  const text = ordersToCsv(orders);
  const rowCount = orders.reduce((sum, order) => sum + order.lines.length, 0);

  function download() {
    // The byte order mark makes Excel read the file as UTF-8.
    const file = new Blob(["\uFEFF", text], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onClose();
    showNotice(`File ${fileName} diunduh.`);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Ekspor CSV"
      description={`${fileName}, ${rowCount} baris barang`}
      footer={
        <>
          <Button onClick={onBack}>{backLabel}</Button>
          <Button variant="primary" onClick={download}>
            Unduh file
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-5">
        <p className="text-foreground-soft">
          Isi file yang akan diunduh. File ini bisa dibuka di Excel.
        </p>
        <pre
          tabIndex={0}
          aria-label="Isi file CSV"
          className="overflow-x-auto rounded-xl bg-background p-4 font-mono text-small leading-relaxed focus-visible:outline-2 focus-visible:outline-primary"
        >
          {text}
        </pre>
      </div>
    </Modal>
  );
}
