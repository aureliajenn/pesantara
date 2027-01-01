export function describeLines(lines: { itemName: string; quantity: number }[]) {
  return lines
    .map(({ itemName, quantity }) => (quantity > 0 ? `${quantity} × ${itemName}` : itemName))
    .join(", ");
}
