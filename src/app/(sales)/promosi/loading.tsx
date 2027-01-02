import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/ui/states";

export default function PromotionsLoading() {
  return (
    <>
      <PageHeader title="Promosi" />
      <LoadingState label="Memuat promosi…" className="px-4 pt-4 lg:px-6" />
    </>
  );
}
