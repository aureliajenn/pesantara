import { formatChatDay, formatClock, formatRupiah } from "@/lib/format";
import { getOrderLines } from "@/lib/mock-data/order-cards";
import { findOrder, previewChange } from "@/lib/mock-data/orders";
import type { ChangeReading } from "@/lib/mock-data/read-change";
import { getItem } from "@/lib/mock-data/stock";
import { describeLines } from "@/lib/order-lines";
import { SHIPPING_LABEL } from "@/lib/order-status";
import type { ChangeCard, Fact } from "@/lib/types";

export type ChangeRequest = Exclude<ChangeReading, { type: "MANUAL" }>;

const SYSTEM = "dari sistem";

const store = globalThis as typeof globalThis & {
  mockChangeRequests?: Record<string, ChangeRequest>;
};

export function getChangeRequest(customerId: string) {
  return store.mockChangeRequests?.[customerId];
}

export function setChangeRequest(customerId: string, request: ChangeRequest | undefined) {
  if (request) (store.mockChangeRequests ??= {})[customerId] = request;
  else delete store.mockChangeRequests?.[customerId];
}

export function buildChangeCard(customerId: string): ChangeCard | null {
  const request = getChangeRequest(customerId);
  if (!request) return null;
  if (request.type === "WITHDRAW") {
    const draft = getOrderLines(customerId).map(({ sku, quantity, requested }) => ({
      itemName: getItem(sku).name,
      quantity: quantity ?? requested,
    }));
    return {
      type: "WITHDRAW",
      orderNumber: null,
      facts: draft.length
        ? [{ label: "Draf ditutup", value: describeLines(draft), source: SYSTEM }]
        : [],
      blockedReason: null,
      total: 0,
      revision: JSON.stringify(draft),
    };
  }

  const { type, orderNumber } = request;
  const order = findOrder(orderNumber);
  if (!order) return null;
  const now = `${describeLines(order.lines)}, ${formatRupiah(order.total)}`;
  const facts: Fact[] = [
    {
      label: "Pesanan",
      value: `${orderNumber}, ${formatChatDay(order.orderedAt)} ${formatClock(order.orderedAt)}`,
      source: SYSTEM,
    },
  ];
  const status = {
    label: "Pengiriman",
    value: SHIPPING_LABEL[order.shippingStatus],
    source: SYSTEM,
  };
  const card = { type, orderNumber, total: order.total, revision: JSON.stringify([request, now]) };
  if (order.shippingStatus !== "PREPARING") {
    return {
      ...card,
      facts: [...facts, status],
      blockedReason: `Pesanan sudah ${status.value.toLowerCase()}. Isinya tidak bisa diubah lagi.`,
    };
  }
  if (request.type === "CANCEL") {
    facts.push(
      { label: "Isi pesanan", value: now, source: SYSTEM },
      { label: "Stok dilepas", value: describeLines(order.lines), source: SYSTEM },
      status,
    );
    return { ...card, facts, blockedReason: null };
  }

  const preview = previewChange(order, request.lines);
  const lines = request.lines.map(({ sku, quantity }) => ({ itemName: getItem(sku).name, quantity }));
  const short = request.lines
    .map(({ sku, quantity }) => ({
      itemName: getItem(sku).name,
      quantity,
      freeStock: preview?.itemOptions.find((option) => option.sku === sku)?.freeStock ?? 0,
    }))
    .find(({ quantity, freeStock }) => quantity > freeStock);
  const changed = preview?.order;
  facts.push(
    { label: "Semula", value: now, source: SYSTEM },
    {
      label: "Menjadi",
      value: [describeLines(lines), ...(changed ? [formatRupiah(changed.total)] : [])].join(", "),
      source: "dari chat, dihitung sistem",
    },
    status,
  );
  return {
    ...card,
    facts,
    total: changed?.total ?? order.total,
    revision: JSON.stringify([request, now, changed?.total]),
    blockedReason: short
      ? `Stok tidak cukup. ${short.itemName} tersedia ${short.freeStock}, dibutuhkan ${short.quantity}.`
      : changed
        ? null
        : "Perubahan ini tidak bisa disimpan.",
  };
}
