export interface CartItem {
  productId: number;
  title: string;
  thumbnail: string;
  price: number;
  stock: number;
  quantity: number;
}

export type CouponKind = "percent" | "fixed" | "free-shipping";

export interface Coupon {
  code: string;
  kind: CouponKind;
  value: number;
  minSubtotal: number;
  description: string;
  expiresAt?: string;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}