import { describe, expect, it } from "vitest";
import { calculateTotals } from "@/lib/cart-pricing";
import { validateCoupon, COUPONS } from "@/lib/coupons";
import type { CartItem } from "@/types/cart";

const item = (price: number, quantity: number): CartItem => ({
  productId: 1, title: "Test", thumbnail: "", price, stock: 99, quantity,
});

describe("calculateTotals", () => {
  it("adds flat shipping and 8% tax under the free-shipping limit", () => {
    expect(calculateTotals([item(10, 2)], null)).toEqual({
      subtotal: 20, discount: 0, shipping: 5.99, tax: 1.6, total: 27.59,
    });
  });
  it("gives free shipping at $50 or more", () => {
    const t = calculateTotals([item(60, 1)], null);
    expect(t.shipping).toBe(0);
    expect(t.total).toBe(64.8);
  });
  it("applies a percent coupon before tax and shipping", () => {
    const welcome = COUPONS.find((c) => c.code === "WELCOME10")!;
    const t = calculateTotals([item(60, 1)], welcome);
    expect(t.discount).toBe(6);
    expect(t.total).toBe(58.32);
  });
});

describe("validateCoupon", () => {
  it("accepts a valid code in any letter case", () => {
    expect(validateCoupon("welcome10", 10).ok).toBe(true);
  });
  it("rejects an unknown code", () => {
    expect(validateCoupon("abc", 10).ok).toBe(false);
  });
  it("rejects an expired code", () => {
    const r = validateCoupon("SUMMER2023", 100);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("expired");
  });
  it("enforces the minimum subtotal", () => {
    expect(validateCoupon("SAVE5", 10).ok).toBe(false);
    expect(validateCoupon("SAVE5", 30).ok).toBe(true);
  });
});
