"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createCustomer } from "@/app/(sales)/pelanggan/actions";
import { AccountForm, makePassword } from "@/components/customers/account-form";
import { PlusIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

export function AddCustomer() {
  const router = useRouter();
  const [password, setPassword] = useState<string | null>(null);

  return (
    <>
      <Button leadingIcon={<PlusIcon />} onClick={() => setPassword(makePassword())}>
        Tambah toko
      </Button>
      {password && (
        <AccountForm
          title="Tambah toko"
          submitLabel="Simpan toko"
          initialPassword={password}
          onSubmit={createCustomer}
          onClose={(customerId) => {
            setPassword(null);
            if (customerId) router.push(`/pelanggan/${customerId}`);
          }}
        />
      )}
    </>
  );
}
