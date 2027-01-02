import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/ui/states";

export default function StockLoading() {
  return (
    <>
      <PageHeader title="Stok" />
      <LoadingState label="Memuat stok…" className="px-4 pt-4 lg:px-6" />
    </>
  );
}
