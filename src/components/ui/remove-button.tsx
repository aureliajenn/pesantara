import { TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type RemoveButtonProps = {
  label: string;
  disabled?: boolean;
  className?: string;
  onClick: () => void;
};

// "label" names the item for screen readers and in the tooltip.
export function RemoveButton({ label, ...props }: RemoveButtonProps) {
  return (
    <Button iconOnly variant="danger" aria-label={label} title={label} {...props}>
      <TrashIcon />
    </Button>
  );
}
