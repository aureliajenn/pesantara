"use client";

import { useState } from "react";
import { createCustomerAccount, resetCustomerPassword } from "@/app/(sales)/pelanggan/actions";
import { AccountForm, makePassword } from "@/components/customers/account-form";
import { useNotice } from "@/components/layout/notice";
import { Button } from "@/components/ui/button";
import { formatPhone } from "@/lib/phone";
import type { Customer } from "@/lib/types";

export function CustomerAccount({ customer }: { customer: Customer }) {
  const { id, name } = customer;
  const { showNotice, hideNotice } = useNotice();
  // Keeps the form the same while the new account appears behind it.
  const [form, setForm] = useState<{ reset: boolean; password: string } | null>(null);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-emphasis font-semibold">Akun web agen</h2>
        <p className="text-foreground-soft">
          {customer.phone
            ? `Nomor HP ${formatPhone(customer.phone)}`
            : customer.contactPhone
              ? `Belum punya akun. Nomor HP ${formatPhone(customer.contactPhone)}`
              : "Belum punya akun"}
        </p>
      </div>
      <Button
        onClick={() => {
          hideNotice();
          setForm({ reset: customer.phone !== null, password: makePassword() });
        }}
      >
        {customer.phone ? "Atur ulang kata sandi" : "Buat akun"}
      </Button>
      {form && (
        <AccountForm
          title={form.reset ? "Atur ulang kata sandi" : "Buat akun agen"}
          submitLabel={form.reset ? "Simpan kata sandi" : "Buat akun"}
          shopName={name}
          initialPhone={customer.phone ?? customer.contactPhone ?? undefined}
          initialPassword={form.password}
          onSubmit={({ phone, password }) =>
            (form.reset ? resetCustomerPassword : createCustomerAccount)({
              customerId: id,
              phone,
              password,
            })
          }
          onClose={(_, notice) => {
            setForm(null);
            if (notice) showNotice(notice);
          }}
        />
      )}
    </div>
  );
}
