import { calculateTotals } from "@/lib/cart-pricing";
import { deliveryPrice } from "@/lib/checkout-rules";
import type { CartItem, CartTotals, Coupon } from "@/types/cart";
import type { DeliveryMethod } from "@/types/checkout";
import type { OrderStatus, PaymentMethodId } from "@/types/order";

const round2 = (value: number) => Math.round(value * 100) / 100;

// Totals for the final order: the cart's discount and tax, plus the price of
// the delivery method the customer picked.
export function calculateOrderTotals(
  items: CartItem[],
  coupon: Coupon | null,
  method: DeliveryMethod
): CartTotals {
  const base = calculateTotals(items, coupon);
  const shipping = deliveryPrice(method, base.shipping);
  const total = round2(base.subtotal - base.discount + shipping + base.tax);
  return { ...base, shipping, total };
}

export function generateOrderId(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const suffix = Math.floor(10000 + Math.random() * 90000);
  return `SS-${year}${month}${day}-${suffix}`;
}

export const PAYMENT_METHODS: {
  id: PaymentMethodId;
  label: string;
  description: string;
}[] = [
  {
    id: "mock-card",
    label: "Mock Card",
    description: "Test-mode card payment. No card details are asked for.",
  },
  {
    id: "mock-upi",
    label: "Mock UPI",
    description: "Test-mode UPI payment. No UPI ID or PIN is asked for.",
  },
  {
    id: "mock-cod",
    label: "Mock Cash on Delivery",
    description: "Test-mode cash on delivery. Nothing is charged now.",
  },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "Shipped",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
};