import { formatChatDay } from "@/lib/format";

export function groupByDay<Item extends { at: string }>(items: Item[]) {
  const groups: { day: string; items: Item[] }[] = [];
  for (const item of items) {
    const day = formatChatDay(item.at);
    const group = groups.at(-1);
    if (group?.day === day) group.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}
