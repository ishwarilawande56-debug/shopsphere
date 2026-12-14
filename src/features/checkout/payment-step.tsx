"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useCheckoutStore } from "@/store/checkout-store";
import { useOrderStore } from "@/store/order-store";
import { DELIVERY_METHODS } from "@/lib/checkout-rules";
import { PAYMENT_METHODS, generateOrderId } from "@/lib/orders";
import { Button } from "@/components/ui/button";
import type { CartItem, CartTotals } from "@/types/cart";
import type { Order, PaymentMethodId } from "@/types/order";

type TestOutcome = "approved" | "declined";

const money = (value: number) => `$${value.toFixed(2)}`;

interface PaymentStepProps {
  items: CartItem[];
  totals: CartTotals;
  couponCode: string | null;
}

export function PaymentStep({ items, totals, couponCode }: PaymentStepProps) {
  const session = useAuthStore((state) => state.session);
  const clearCart = useCartStore((state) => state.clearCart);
  const customer = useCheckoutStore((state) => state.customer);
  const address = useCheckoutStore((state) => state.address);
  const deliveryId = useCheckoutStore((state) => state.deliveryId);
  const goToStep = useCheckoutStore((state) => state.goToStep);
  const addOrder = useOrderStore((state) => state.addOrder);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>("mock-card");
  const [outcome, setOutcome] = useState<TestOutcome>("approved");
  const [agreed, setAgreed] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!agreed) {
      setError("Please confirm that you understand this is a test payment.");
      return;
    }

    setError("");
    setProcessing(true);

    timer.current = window.setTimeout(() => {
      if (outcome === "declined") {
        setProcessing(false);
        setError(
          "Test payment declined. Your cart is unchanged. Try another method or run it again."
        );
        return;
      }

      const method =
        DELIVERY_METHODS.find((m) => m.id === deliveryId) ??
        DELIVERY_METHODS[0];
      const placedAt = new Date().toISOString();

      const order: Order = {
        id: generateOrderId(),
        userId: session?.user.id ?? "guest",
        placedAt,
        status: "placed",
        statusTimes: { placed: placedAt },
        items: items.map(({ productId, title, thumbnail, price, quantity }) => ({
          productId,
          title,
          thumbnail,
          price,
          quantity,
        })),
        customer,
        address,
        deliveryId: method.id,
        deliveryLabel: method.label,
        deliveryEta: method.eta,
        paymentMethod,
        couponCode,
        totals,
      };

      addOrder(order);
      clearCart();
      goToStep("confirmation");
    }, 1200);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <h2 className="text-lg font-semibold">Payment</h2>

      <div
        role="note"
        className="rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800"
      >
        <strong>Test mode.</strong> No real payment is made. No card number,
        UPI ID, PIN or bank details are asked for or stored.
      </div>

      <fieldset className="space-y-3">
        <legend className="mb-2 font-medium">Payment method (test)</legend>
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.id}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
              paymentMethod === method.id ? "border-black" : ""
            }`}
          >
            <input
              type="radio"
              name="payment"
              value={method.id}
              checked={paymentMethod === method.id}
              onChange={() => setPaymentMethod(method.id)}
              className="mt-1"
            />
            <span>
              <span className="block font-medium">{method.label}</span>
              <span className="block text-sm text-gray-500">
                {method.description}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="outcome" className="text-sm font-medium">
          Test outcome (to try success and failure)
        </label>
        <select
          id="outcome"
          value={outcome}
          onChange={(e) => setOutcome(e.target.value as TestOutcome)}
          className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm"
        >
          <option value="approved">Payment approved</option>
          <option value="declined">Payment declined</option>
        </select>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            setError("");
          }}
          className="mt-1"
        />
        <span>
          I understand this is a simulated test-mode payment and no money will
          be charged.
        </span>
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={processing}
          onClick={() => goToStep("review")}
        >
          Back
        </Button>
        <Button type="submit" disabled={processing}>
          {processing
            ? "Processing test payment…"
            : `Place test order (${money(totals.total)})`}
        </Button>
      </div>
    </form>
  );
}