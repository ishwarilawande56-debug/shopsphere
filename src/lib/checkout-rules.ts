import type { Address, CustomerInfo, DeliveryMethod } from "@/types/checkout";

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const DELIVERY_METHODS: DeliveryMethod[] = [
  {
    id: "standard",
    label: "Standard delivery",
    eta: "5-7 business days",
    price: null,
  },
  {
    id: "express",
    label: "Express delivery",
    eta: "2-3 business days",
    price: 12.99,
  },
  {
    id: "overnight",
    label: "Next-day delivery",
    eta: "Next business day",
    price: 24.99,
  },
];

export function deliveryPrice(
  method: DeliveryMethod,
  standardShipping: number
): number {
  return method.price ?? standardShipping;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PIN_PATTERN = /^\d{6}$/;

export function validateCustomer(
  values: CustomerInfo
): FieldErrors<CustomerInfo> {
  const errors: FieldErrors<CustomerInfo> = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }
  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 12) {
    errors.phone = "Enter a valid phone number (10 digits).";
  }

  return errors;
}

export function validateAddress(values: Address): FieldErrors<Address> {
  const errors: FieldErrors<Address> = {};

  if (values.line1.trim().length < 5) {
    errors.line1 = "Enter your street address.";
  }
  if (values.city.trim().length < 2) {
    errors.city = "Enter your city.";
  }
  if (values.state.trim().length < 2) {
    errors.state = "Enter your state.";
  }
  if (!PIN_PATTERN.test(values.postalCode.trim())) {
    errors.postalCode = "Enter a 6-digit PIN code.";
  }

  return errors;
}