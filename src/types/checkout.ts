export type CheckoutStep =
  | "customer"
  | "address"
  | "delivery"
  | "review"
  | "payment"
  | "confirmation";

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

export interface Address {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
}

export type DeliveryMethodId = "standard" | "express" | "overnight";

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  eta: string;
  // null means "use the cart's own shipping rule"
  price: number | null;
}