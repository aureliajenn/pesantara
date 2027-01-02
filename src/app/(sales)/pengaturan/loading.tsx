import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/ui/states";

export default function SettingsLoading() {
  return (
    <>
      <PageHeader title="Pengaturan" />
      <LoadingState label="Memuat pengaturan…" className="px-4 pt-4 lg:px-6" />
    </>
  );
}
