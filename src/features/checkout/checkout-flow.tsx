"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useCheckoutStore } from "@/store/checkout-store";
import { calculateTotals } from "@/lib/cart-pricing";
import {
  DELIVERY_METHODS,
  deliveryPrice,
  validateAddress,
  validateCustomer,
} from "@/lib/checkout-rules";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import type { Address, CheckoutStep, CustomerInfo } from "@/types/checkout";

const subscribe = () => () => {};
const money = (value: number) => `$${value.toFixed(2)}`;

const STEPS: { id: CheckoutStep; label: string }[] = [
  { id: "customer", label: "Your details" },
  { id: "address", label: "Address" },
  { id: "delivery", label: "Delivery" },
  { id: "review", label: "Review" },
  { id: "payment", label: "Payment" },
];

function StepIndicator({ current }: { current: CheckoutStep }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current);

  return (
    <ol
      aria-label="Checkout progress"
      className="mb-8 flex flex-wrap gap-2 text-sm"
    >
      {STEPS.map((step, index) => (
        <li
          key={step.id}
          aria-current={index === currentIndex ? "step" : undefined}
          className={`rounded-full px-3 py-1 ${
            index === currentIndex
              ? "bg-black text-white"
              : index < currentIndex
                ? "bg-gray-200"
                : "border text-gray-500"
          }`}
        >
          {index + 1}. {step.label}
        </li>
      ))}
    </ol>
  );
}

function CustomerStep() {
  const customer = useCheckoutStore((state) => state.customer);
  const setCustomer = useCheckoutStore((state) => state.setCustomer);
  const goToStep = useCheckoutStore((state) => state.goToStep);
  const [touched, setTouched] = useState<
    Partial<Record<keyof CustomerInfo, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateCustomer(customer);

  const errorFor = (field: keyof CustomerInfo) =>
    touched[field] || submitted ? errors[field] : undefined;
  const markTouched = (field: keyof CustomerInfo) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    goToStep("address");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold">Your details</h2>
      <FormField
        id="name"
        label="Full name"
        autoComplete="name"
        value={customer.name}
        error={errorFor("name")}
        onChange={(value) => setCustomer({ ...customer, name: value })}
        onBlur={() => markTouched("name")}
      />
      <FormField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        value={customer.email}
        error={errorFor("email")}
        onChange={(value) => setCustomer({ ...customer, email: value })}
        onBlur={() => markTouched("email")}
      />
      <FormField
        id="phone"
        label="Phone number"
        type="tel"
        autoComplete="tel"
        value={customer.phone}
        error={errorFor("phone")}
        onChange={(value) => setCustomer({ ...customer, phone: value })}
        onBlur={() => markTouched("phone")}
      />
      <div className="flex gap-3">
        <Link
          href="/cart"
          className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
        >
          Back to cart
        </Link>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}

function AddressStep() {
  const address = useCheckoutStore((state) => state.address);
  const setAddress = useCheckoutStore((state) => state.setAddress);
  const goToStep = useCheckoutStore((state) => state.goToStep);
  const [touched, setTouched] = useState<
    Partial<Record<keyof Address, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateAddress(address);

  const errorFor = (field: keyof Address) =>
    touched[field] || submitted ? errors[field] : undefined;
  const markTouched = (field: keyof Address) =>
    setTouched((previous) => ({ ...previous, [field]: true }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    goToStep("delivery");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold">Shipping address</h2>
      <FormField
        id="line1"
        label="Address line 1"
        autoComplete="address-line1"
        value={address.line1}
        error={errorFor("line1")}
        onChange={(value) => setAddress({ ...address, line1: value })}
        onBlur={() => markTouched("line1")}
      />
      <FormField
        id="line2"
        label="Address line 2 (optional)"
        autoComplete="address-line2"
        value={address.line2}
        onChange={(value) => setAddress({ ...address, line2: value })}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="city"
          label="City"
          autoComplete="address-level2"
          value={address.city}
          error={errorFor("city")}
          onChange={(value) => setAddress({ ...address, city: value })}
          onBlur={() => markTouched("city")}
        />
        <FormField
          id="state"
          label="State"
          autoComplete="address-level1"
          value={address.state}
          error={errorFor("state")}
          onChange={(value) => setAddress({ ...address, state: value })}
          onBlur={() => markTouched("state")}
        />
      </div>
      <FormField
        id="postalCode"
        label="PIN code"
        autoComplete="postal-code"
        value={address.postalCode}
        error={errorFor("postalCode")}
        onChange={(value) => setAddress({ ...address, postalCode: value })}
        onBlur={() => markTouched("postalCode")}
      />
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => goToStep("customer")}
        >
          Back
        </Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}

function DeliveryStep({ standardShipping }: { standardShipping: number }) {
  const deliveryId = useCheckoutStore((state) => state.deliveryId);
  const setDelivery = useCheckoutStore((state) => state.setDelivery);
  const goToStep = useCheckoutStore((state) => state.goToStep);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    goToStep("review");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="mb-2 text-lg font-semibold">Delivery method</legend>
        {DELIVERY_METHODS.map((method) => {
          const price = deliveryPrice(method, standardShipping);
          return (
            <label
              key={method.id}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-4 ${
                deliveryId === method.id ? "border-black" : ""
              }`}
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="delivery"
                  value={method.id}
                  checked={deliveryId === method.id}
                  onChange={() => setDelivery(method.id)}
                />
                <span>
                  <span className="block font-medium">{method.label}</span>
                  <span className="block text-sm text-gray-500">
                    {method.eta}
                  </span>
                </span>
              </span>
              <span className="font-medium">
                {price === 0 ? "Free" : money(price)}
              </span>
            </label>
          );
        })}
      </fieldset>
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => goToStep("address")}
        >
          Back
        </Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  );
}

function ReviewPlaceholder() {
  const customer = useCheckoutStore((state) => state.customer);
  const address = useCheckoutStore((state) => state.address);
  const deliveryId = useCheckoutStore((state) => state.deliveryId);
  const goToStep = useCheckoutStore((state) => state.goToStep);
  const method = DELIVERY_METHODS.find((m) => m.id === deliveryId);

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold">Review your details</h2>

      <section className="rounded-lg border p-4 text-sm">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-medium">Contact</h3>
          <button
            type="button"
            onClick={() => goToStep("customer")}
            className="underline"
          >
            Edit
          </button>
        </div>
        <p>{customer.name}</p>
        <p>{customer.email}</p>
        <p>{customer.phone}</p>
      </section>

      <section className="rounded-lg border p-4 text-sm">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-medium">Shipping address</h3>
          <button
            type="button"
            onClick={() => goToStep("address")}
            className="underline"
          >
            Edit
          </button>
        </div>
        <p>{address.line1}</p>
        {address.line2 && <p>{address.line2}</p>}
        <p>
          {address.city}, {address.state} {address.postalCode}
        </p>
      </section>

      <section className="rounded-lg border p-4 text-sm">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="font-medium">Delivery</h3>
          <button
            type="button"
            onClick={() => goToStep("delivery")}
            className="underline"
          >
            Edit
          </button>
        </div>
        <p>
          {method?.label} ({method?.eta})
        </p>
      </section>

      <p className="text-sm text-gray-500">
        The full order summary and the mock payment step come next.
      </p>
    </div>
  );
}

export function CheckoutFlow() {
  // checkout data is read from localStorage, so wait until the browser has mounted
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const session = useAuthStore((state) => state.session);
  const items = useCartStore((state) => state.items);
  const coupon = useCartStore((state) => state.coupon);
  const step = useCheckoutStore((state) => state.step);
  const customer = useCheckoutStore((state) => state.customer);
  const setCustomer = useCheckoutStore((state) => state.setCustomer);

  // pre-fill name and email from the logged-in account, once
  useEffect(() => {
    if (mounted && session && customer.name === "" && customer.email === "") {
      setCustomer({
        ...customer,
        name: session.user.name,
        email: session.user.email,
      });
    }
  }, [mounted, session, customer, setCustomer]);

  if (!mounted) {
    return (
      <main className="mx-auto max-w-6xl p-4">
        <p className="py-12 text-center text-gray-500">Loading checkout…</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl p-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">Your cart is empty</h1>
        <p className="mb-6 text-gray-500">
          Add something to your cart before checking out.
        </p>
        <Link
          href="/"
          className="rounded-md bg-black px-4 py-2 text-sm text-white"
        >
          Continue shopping
        </Link>
      </main>
    );
  }

  const rawSubtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const activeCoupon =
    coupon !== null && rawSubtotal >= coupon.minSubtotal ? coupon : null;
  const totals = calculateTotals(items, activeCoupon);

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Checkout</h1>
      <StepIndicator current={step} />

      <div className="grid gap-8 md:grid-cols-[1fr_300px]">
        <div>
          {step === "customer" && <CustomerStep />}
          {step === "address" && <AddressStep />}
          {step === "delivery" && (
            <DeliveryStep standardShipping={totals.shipping} />
          )}
          {(step === "review" ||
            step === "payment" ||
            step === "confirmation") && <ReviewPlaceholder />}
        </div>

        <aside className="h-fit rounded-lg border p-4">
          <h2 className="mb-3 text-lg font-semibold">Your order</h2>
          <ul className="space-y-1 text-sm">
            {items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-2">
                <span className="line-clamp-1">
                  {item.title} × {item.quantity}
                </span>
                <span>{money(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t pt-3 text-sm font-medium">
            <span>Subtotal</span>
            <span>{money(totals.subtotal)}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}