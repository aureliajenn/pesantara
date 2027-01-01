import { TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import type { OrderReply } from "@/lib/types";

type ReplyOfferProps = {
  offer: OrderReply["offers"][number];
  disabled?: boolean;
  onRemove: () => void;
};

export function ReplyOffer({ offer, disabled, onRemove }: ReplyOfferProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 rounded-xl bg-background py-2 pr-2 pl-4">
      <p className="min-w-0 flex-1 basis-60 py-2">{offer.text}</p>
      <Button
        variant="danger"
        leadingIcon={<TrashIcon />}
        disabled={disabled}
        aria-label={`Hapus tawaran ${offer.itemName}`}
        onClick={onRemove}
      >
        Hapus tawaran
      </Button>
    </div>
  );
}
