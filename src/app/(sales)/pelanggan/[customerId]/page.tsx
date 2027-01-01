import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerDetails } from "@/components/customers/customer-details";
import { getCustomer } from "@/lib/mock-data/customers";
import { requireSalesUser } from "@/lib/session";

export const metadata: Metadata = { title: "Pelanggan | Pesantara" };

export default async function CustomerPage({ params }: PageProps<"/pelanggan/[customerId]">) {
  await requireSalesUser();
  const { customerId } = await params;
  const customer = await getCustomer(customerId);
  if (!customer) notFound();

  return <CustomerDetails key={customerId} customer={customer} />;
}
