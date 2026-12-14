"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useOrderStore } from "@/store/order-store";
import { useMounted } from "@/hooks/use-mounted";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { Badge } from "@/components/ui/badge";

const money = (value: number) => `$${value.toFixed(2)}`;

export function OrderList() {
  const mounted = useMounted();
  const session = useAuthStore((state) => state.session);
  const orders = useOrderStore((state) => state.orders);

  if (!mounted) {
    return (
      <main className="mx-auto max-w-4xl p-4">
        <p className="py-12 text-center text-gray-500">Loading your orders…</p>
      </main>
    );
  }

  const mine = orders.filter((order) => order.userId === session?.user.id);

  if (mine.length === 0) {
    return (
      <main className="mx-auto max-w-4xl p-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">No orders yet</h1>
        <p className="mb-6 text-gray-500">
          When you place an order, you can follow it here.
        </p>
        <Link
          href="/"
          className="rounded-md bg-black px-4 py-2 text-sm text-white"
        >
          Start shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-4">
      <h1 className="mb-6 text-2xl font-bold">My orders ({mine.length})</h1>
      <ul className="space-y-4">
        {mine.map((order) => {
          const itemCount = order.items.reduce(
            (total, item) => total + item.quantity,
            0
          );
          return (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="block rounded-lg border p-4 hover:bg-gray-50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{order.id}</span>
                  <Badge variant="secondary">
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  Placed on {new Date(order.placedAt).toLocaleDateString()}
                </p>
                <p className="mt-1 line-clamp-1 text-sm">
                  {order.items.map((item) => item.title).join(", ")}
                </p>
                <p className="mt-2 text-sm">
                  {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                  <strong>{money(order.totals.total)}</strong>
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
