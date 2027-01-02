import { Switch } from "@/components/ui/switch";

type NotifyCustomerProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  // Left out while the message cannot be made yet.
  message?: string;
  busy?: boolean;
};

export function NotifyCustomer({ checked, onCheckedChange, message, busy }: NotifyCustomerProps) {
  return (
    <>
      <Switch
        className="font-semibold"
        label="Kirim pesan ke pelanggan"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
      />
      {checked && message && (
        <p className={`rounded-xl bg-background p-4 ${busy ? "opacity-50" : ""}`}>{message}</p>
      )}
    </>
  );
}
