"use client";

import { useState } from "react";
import {
  createCustomerAccount,
  resetCustomerPassword,
} from "@/app/(sales)/pelanggan/actions";
import { AccountForm, makePassword } from "@/components/customers/account-form";
import { Button } from "@/components/ui/button";
import type { Customer } from "@/lib/types";

export function CustomerAccount({ customer }: { customer: Customer }) {
  const { id, name } = customer;
  // Keeps the form the same while the new account appears behind it.
  const [form, setForm] = useState<{ phone: string | null; password: string } | null>(null);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p>{customer.phone ? `Nomor HP ${customer.phone}` : "Belum punya akun."}</p>
      <Button onClick={() => setForm({ phone: customer.phone, password: makePassword() })}>
        {customer.phone ? "Atur ulang kata sandi" : "Buat akun"}
      </Button>
      {form && (
        <AccountForm
          title={form.phone ? "Atur ulang kata sandi" : "Buat akun agen"}
          submitLabel={form.phone ? "Simpan kata sandi" : "Buat akun"}
          shopName={name}
          phone={form.phone ?? undefined}
          initialPassword={form.password}
          onSubmit={({ phone, password }) =>
            form.phone
              ? resetCustomerPassword({ customerId: id, password })
              : createCustomerAccount({ customerId: id, phone, password })
          }
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
}
