"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useOrderStore } from "@/store/order-store";
import { useMounted } from "@/hooks/use-mounted";
import { TAX_RATE } from "@/lib/cart-pricing";
import { ORDER_STATUS_LABELS, PAYMENT_METHODS } from "@/lib/orders";
import {
  ORDER_FLOW,
  expectedDeliveryDate,
  nextStatus,
} from "@/lib/order-tracking";
import { Button } from "@/components/ui/button";

const money = (value: number) => `$${value.toFixed(2)}`;

export function OrderDetail() {
  const params = useParams<{ id: string }>();
  const mounted = useMounted();
  const session = useAuthStore((state) => state.session);
  const orders = useOrderStore((state) => state.orders);
  const advanceStatus = useOrderStore((state) => state.advanceStatus);

  if (!mounted) {
    return (
      <main className="mx-auto max-w-4xl p-4">
        <p className="py-12 text-center text-gray-500">Loading your order…</p>
      </main>
    );
  }

  const order = orders.find(
    (o) => o.id === params.id && o.userId === session?.user.id
  );

  if (!order) {
    return (
      <main className="mx-auto max-w-4xl p-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">Order not found</h1>
        <p className="mb-6 text-gray-500">
          We could not find this order in your account.
        </p>
        <Link href="/orders" className="underline">
          Back to my orders
        </Link>
      </main>
    );
  }

  const currentIndex = ORDER_FLOW.indexOf(order.status);
  const upcoming = nextStatus(order.status);
  const payment = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod);

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-4">
      <Link href="/orders" className="text-sm text-gray-600 hover:underline">
        ← Back to my orders
      </Link>

      <div>
        <h1 className="text-2xl font-bold">Order {order.id}</h1>
        <p className="text-sm text-gray-600">
          Placed on {new Date(order.placedAt).toLocaleString()}
        </p>
      </div>

      <section
        aria-labelledby="tracking-heading"
        className="rounded-lg border p-4"
      >
        <h2 id="tracking-heading" className="mb-1 font-medium">
          Order tracking
        </h2>
        <p className="mb-4 text-sm text-gray-600">
          {order.status === "delivered"
            ? "Your order has been delivered."
            : `Expected delivery by ${expectedDeliveryDate(order).toLocaleDateString()}`}
        </p>

        <ol className="space-y-4">
          {ORDER_FLOW.map((status, index) => {
            const done = index <= currentIndex;
            const time = order.statusTimes[status];
            return (
              <li
                key={status}
                aria-current={index === currentIndex ? "step" : undefined}
                className="flex items-start gap-3"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                    done ? "border-black bg-black text-white" : "text-transparent"
                  }`}
                >
                  ✓
                </span>
                <span>
                  <span
                    className={`block text-sm ${
                      done ? "font-medium" : "text-gray-500"
                    }`}
                  >
                    {ORDER_STATUS_LABELS[status]}
                    {done && <span className="sr-only"> (done)</span>}
                  </span>
                  {time && (
                    <span className="block text-xs text-gray-500">
                      {new Date(time).toLocaleString()}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>

        {upcoming && (
          <div className="mt-5 border-t pt-4">
            <Button variant="outline" onClick={() => advanceStatus(order.id)}>
              Simulate next step: {ORDER_STATUS_LABELS[upcoming]}
            </Button>
            <p className="mt-1 text-xs text-gray-500">
              Demo only. In a real shop the warehouse updates this.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-lg border p-4 text-sm">
        <h2 className="mb-2 font-medium">Items</h2>
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnail}
                alt=""
                className="h-12 w-12 rounded bg-gray-100 object-cover"
              />
              <Link
                href={`/products/${item.productId}`}
                className="flex-1 hover:underline"
              >
                {item.title} × {item.quantity}
              </Link>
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
              {order.totals.shipping === 0 ? "Free" : money(order.totals.shipping)}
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
    </main>
  );
}
