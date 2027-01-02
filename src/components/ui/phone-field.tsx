import type { ComponentProps } from "react";
import { TextField } from "@/components/ui/text-field";
import { isMobilePhone, normalizePhone } from "@/lib/phone";

type PhoneFieldProps = Omit<ComponentProps<typeof TextField>, "label" | "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

export function PhoneField({ value, onValueChange, error, ...props }: PhoneFieldProps) {
  const phone = normalizePhone(value);
  const formatError =
    phone.length > 9 && !isMobilePhone(phone) ? "Tulis nomor HP yang diawali 08." : undefined;

  return (
    <TextField
      placeholder="0812-0000-0006"
      {...props}
      label="Nomor HP"
      type="tel"
      inputMode="tel"
      autoComplete="off"
      maxLength={30}
      error={error ?? formatError}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
    />
  );
}
