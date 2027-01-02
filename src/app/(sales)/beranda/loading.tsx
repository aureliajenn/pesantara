import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/ui/states";

export default function HomeLoading() {
  return (
    <>
      <PageHeader title="Beranda" />
      <LoadingState label="Memuat beranda…" className="px-4 pt-4 lg:px-6" />
    </>
  );
}
