import type { Coupon } from "@/types/cart";

export const COUPONS: Coupon[] = [
  {
    code: "WELCOME10",
    kind: "percent",
    value: 10,
    minSubtotal: 0,
    description: "10% off your order",
  },
  {
    code: "SAVE5",
    kind: "fixed",
    value: 5,
    minSubtotal: 30,
    description: "$5 off orders over $30",
  },
  {
    code: "FREESHIP",
    kind: "free-shipping",
    value: 0,
    minSubtotal: 0,
    description: "Free shipping",
  },
  {
    code: "SUMMER2023",
    kind: "percent",
    value: 20,
    minSubtotal: 0,
    description: "20% off your order",
    expiresAt: "2023-09-01",
  },
];

export type CouponResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; error: string };

export function validateCoupon(
  input: string,
  subtotal: number,
  now: Date = new Date()
): CouponResult {
  const code = input.trim().toUpperCase();
  if (!code) {
    return { ok: false, error: "Enter a coupon code." };
  }

  const coupon = COUPONS.find((c) => c.code === code);
  if (!coupon) {
    return { ok: false, error: "This coupon code is not valid." };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return { ok: false, error: `This coupon expired on ${coupon.expiresAt}.` };
  }

  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      error: `This coupon needs a subtotal of at least $${coupon.minSubtotal.toFixed(2)}.`,
    };
  }

  return { ok: true, coupon };
}