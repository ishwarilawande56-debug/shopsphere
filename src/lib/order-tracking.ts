import type { DeliveryMethodId } from "@/types/checkout";
import type { Order, OrderStatus } from "@/types/order";

export const ORDER_FLOW: OrderStatus[] = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "out-for-delivery",
  "delivered",
];

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_FLOW.indexOf(status);
  if (index < 0 || index >= ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[index + 1];
}

const ETA_DAYS: Record<DeliveryMethodId, number> = {
  standard: 7,
  express: 3,
  overnight: 1,
};

export function expectedDeliveryDate(order: Order): Date {
  const date = new Date(order.placedAt);
  date.setDate(date.getDate() + ETA_DAYS[order.deliveryId]);
  return date;
}
