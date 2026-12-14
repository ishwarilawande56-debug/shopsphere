"use client";

import Link from "next/link";
import { useOrderStore } from "@/store/order-store";
import { ORDER_STATUS_LABELS, PAYMENT_METHODS } from "@/lib/orders";
import { TAX_RATE } from "@/lib/cart-pricing";

const money = (value: number) => `$${value.toFixed(2)}`;

export function ConfirmationStep() {
  const order = useOrderStore((state) =>
    state.orders.find((o) => o.id === state.lastOrderId)
  );

  if (!order) {
    return (
      <div className="py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">No recent order found</h1>
        <Link href="/orders" className="underline">
          View your orders
        </Link>
      </div>
    );
  }

  const payment = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-green-200 bg-green-50 p-6 text-center">
        <h1 className="text-2xl font-bold text-green-800">
          Thank you, your test order is placed
        </h1>
        <p className="mt-2 text-sm text-green-800">
          Order ID: <strong>{order.id}</strong>
        </p>
        <p className="mt-1 text-xs text-green-700">
          Status: {ORDER_STATUS_LABELS[order.status]} ·{" "}
          {new Date(order.placedAt).toLocaleString()}
        </p>
      </div>

      <section className="rounded-lg border p-4 text-sm">
        <h2 className="mb-2 font-medium">Items</h2>
        <ul className="space-y-1">
          {order.items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-2">
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border p-4 text-sm">
          <h2 className="mb-1 font-medium">Delivering to</h2>
          <p>{order.customer.name}</p>
          <p>{order.address.line1}</p>
          {order.address.line2 && <p>{order.address.line2}</p>}
          <p>
            {order.address.city}, {order.address.state}{" "}
            {order.address.postalCode}
          </p>
          <p className="mt-2 text-gray-600">
            {order.deliveryLabel} ({order.deliveryEta})
          </p>
        </section>

        <section className="space-y-1 rounded-lg border p-4 text-sm">
          <h2 className="mb-1 font-medium">Payment (test mode)</h2>
          <p className="text-gray-600">{payment?.label}</p>
          <div className="flex justify-between pt-2">
            <span>Subtotal</span>
            <span>{money(order.totals.subtotal)}</span>
          </div>
          {order.totals.discount > 0 && (
            <div className="flex justify-between text-green-700">
              <span>Discount ({order.couponCode})</span>
              <span>−{money(order.totals.discount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping</span>
            <span>
              {order.totals.shipping === 0
                ? "Free"
                : money(order.totals.shipping)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
            <span>{money(order.totals.tax)}</span>
          </div>
          <div className="flex justify-between border-t pt-2 font-semibold">
            <span>Total</span>
            <span>{money(order.totals.total)}</span>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="rounded-md bg-black px-4 py-2 text-sm text-white"
        >
          View my orders
        </Link>
        <Link
          href="/"
          className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}