import { RemoveButton } from "@/components/ui/remove-button";
import type { OrderReply } from "@/lib/types";

type ReplyOfferProps = {
  offer: OrderReply["offers"][number];
  disabled?: boolean;
  onRemove: () => void;
};

export function ReplyOffer({ offer, disabled, onRemove }: ReplyOfferProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-background py-2 pr-2 pl-4">
      <p className="min-w-0 flex-1 py-2">{offer.text}</p>
      <RemoveButton
        label={`Hapus tawaran ${offer.itemName}`}
        disabled={disabled}
        onClick={onRemove}
      />
    </div>
  );
}
