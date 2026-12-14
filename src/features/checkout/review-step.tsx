"use client";

import { useCheckoutStore } from "@/store/checkout-store";
import { DELIVERY_METHODS } from "@/lib/checkout-rules";
import { TAX_RATE } from "@/lib/cart-pricing";
import { Button } from "@/components/ui/button";
import type { CartItem, CartTotals } from "@/types/cart";

const money = (value: number) => `$${value.toFixed(2)}`;

interface ReviewStepProps {
  items: CartItem[];
  totals: CartTotals;
  couponCode: string | null;
}

export function ReviewStep({ items, totals, couponCode }: ReviewStepProps) {
  const customer = useCheckoutStore((state) => state.customer);
  const address = useCheckoutStore((state) => state.address);
  const deliveryId = useCheckoutStore((state) => state.deliveryId);
  const goToStep = useCheckoutStore((state) => state.goToStep);
  const method = DELIVERY_METHODS.find((m) => m.id === deliveryId);

  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold">Order summary</h2>

      <section className="rounded-lg border p-4 text-sm">
        <h3 className="mb-2 font-medium">Items</h3>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-2">
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>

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

      <section className="space-y-2 rounded-lg border p-4 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{money(totals.subtotal)}</span>
        </div>
        {totals.discount > 0 && (
          <div className="flex justify-between text-green-700">
            <span>Discount ({couponCode})</span>
            <span>−{money(totals.discount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Shipping ({method?.label})</span>
          <span>{totals.shipping === 0 ? "Free" : money(totals.shipping)}</span>
        </div>
        <div className="flex justify-between">
          <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
          <span>{money(totals.tax)}</span>
        </div>
        <div className="flex justify-between border-t pt-2 text-base font-semibold">
          <span>Total</span>
          <span>{money(totals.total)}</span>
        </div>
      </section>

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => goToStep("delivery")}
        >
          Back
        </Button>
        <Button type="button" onClick={() => goToStep("payment")}>
          Continue to payment
        </Button>
      </div>
    </div>
  );
}