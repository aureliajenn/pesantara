import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { AddCustomer } from "@/components/customers/add-customer";
import { CustomerList } from "@/components/customers/customer-list";
import { ListPanes } from "@/components/layout/list-panes";
import { ReloadButton } from "@/components/ui/reload-button";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { getCustomers } from "@/lib/mock-data/customers";
import { requireSalesUser } from "@/lib/session";

async function CustomerListLoader() {
  await requireSalesUser();
  const customers = await getCustomers().catch(() => null);
  if (!customers) {
    return (
      <ErrorState
        title="Daftar toko gagal dimuat"
        description="Periksa koneksi internet, lalu muat ulang."
        action={<ReloadButton />}
      />
    );
  }
  return <CustomerList customers={customers} />;
}

export default function CustomersLayout({ children }: { children: React.ReactNode }) {
  return (
    <ListPanes
      title="Pelanggan"
      listLabel="Daftar pelanggan"
      action={<AddCustomer />}
      list={
        <Suspense fallback={<LoadingState label="Memuat daftar toko…" className="px-4 pt-4" />}>
          <CustomerListLoader />
        </Suspense>
      }
    >
      <AutoRefresh />
      {children}
    </ListPanes>
  );
}
