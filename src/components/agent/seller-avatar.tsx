import type { Seller } from "@/lib/types";

export function SellerAvatar({ seller, className = "size-10" }: { seller: Seller; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: seller.color }}
      className={`grid shrink-0 place-items-center rounded-full font-semibold text-on-primary ${className}`}
    >
      {seller.name[0]}
    </span>
  );
}
