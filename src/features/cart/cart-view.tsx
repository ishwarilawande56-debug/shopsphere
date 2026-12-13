"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";

const subscribe = () => () => {};

export function CartView() {
  // the cart is read from localStorage, so wait until the browser has mounted
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const [limitMessages, setLimitMessages] = useState<Record<number, string>>(
    {}
  );

  if (!mounted) {
    return (
      <main className="mx-auto max-w-6xl p-4">
        <p className="py-12 text-center text-gray-500">Loading your cart…</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl p-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">Your cart is empty</h1>
        <p className="mb-6 text-gray-500">
          Add something you like and it will show up here.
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

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  function changeQuantity(productId: number, stock: number, quantity: number) {
    const result = setQuantity(productId, quantity);
    setLimitMessages((previous) => {
      const next = { ...previous };
      if (result === "clamped") {
        next[productId] = `Only ${stock} in stock, so the quantity was set to ${stock}.`;
      } else {
        delete next[productId];
      }
      return next;
    });
  }

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart ({itemCount})</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <ul className="space-y-4">
          {items.map((item) => (
            <li
              key={item.productId}
              className="flex gap-4 rounded-lg border p-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnail}
                alt=""
                className="h-20 w-20 rounded bg-gray-100 object-cover"
              />
              <div className="flex flex-1 flex-col gap-2">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-medium hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-gray-500">
                  ${item.price.toFixed(2)} each
                </p>
                <div className="flex items-center gap-4">
                  <div
                    role="group"
                    aria-label={`Quantity for ${item.title}`}
                    className="flex items-center rounded-md border"
                  >
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.title}`}
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        changeQuantity(
                          item.productId,
                          item.stock,
                          item.quantity - 1
                        )
                      }
                      className="px-3 py-1 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.title}`}
                      onClick={() =>
                        changeQuantity(
                          item.productId,
                          item.stock,
                          item.quantity + 1
                        )
                      }
                      className="px-3 py-1"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                {limitMessages[item.productId] && (
                  <p role="status" className="text-sm text-amber-700">
                    {limitMessages[item.productId]}
                  </p>
                )}
              </div>
              <p className="font-semibold">
                ${(item.price * item.quantity).toFixed(2)}
              </p>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-lg border p-4">
          <h2 className="mb-3 text-lg font-semibold">Order summary</h2>
          <div className="flex justify-between text-sm">
            <span>Subtotal ({itemCount} items)</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}