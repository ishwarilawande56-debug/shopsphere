import type { CartItem, CartTotals, Coupon } from "@/types/cart";

export const FREE_SHIPPING_THRESHOLD = 50;
export const FLAT_SHIPPING = 5.99;
export const TAX_RATE = 0.08;

const round2 = (value: number) => Math.round(value * 100) / 100;

export function unitPriceOf(price: number, discountPercentage: number): number {
  return round2(price * (1 - discountPercentage / 100));
}

export function calculateTotals(
  items: CartItem[],
  coupon: Coupon | null
): CartTotals {
  const subtotal = round2(
    items.reduce((total, item) => total + item.price * item.quantity, 0)
  );

  let discount = 0;
  if (coupon?.kind === "percent") {
    discount = round2((subtotal * coupon.value) / 100);
  } else if (coupon?.kind === "fixed") {
    discount = Math.min(coupon.value, subtotal);
  }

  const discounted = round2(subtotal - discount);
  const freeShipping =
    coupon?.kind === "free-shipping" || discounted >= FREE_SHIPPING_THRESHOLD;
  const shipping = items.length === 0 || freeShipping ? 0 : FLAT_SHIPPING;
  const tax = round2(discounted * TAX_RATE);
  const total = round2(discounted + shipping + tax);

  return { subtotal, discount, shipping, tax, total };
}