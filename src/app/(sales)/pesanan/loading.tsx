import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/ui/states";

export default function OrdersLoading() {
  return (
    <>
      <PageHeader title="Pesanan" />
      <LoadingState label="Memuat pesanan…" className="px-4 pt-4 lg:px-6" />
    </>
  );
}
