"use client";

import { useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { useCartSync } from "@/hooks/use-cart-sync";
import { validateCoupon } from "@/lib/coupons";
import {
  FREE_SHIPPING_THRESHOLD,
  TAX_RATE,
  calculateTotals,
} from "@/lib/cart-pricing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const subscribe = () => () => {};
const money = (value: number) => `$${value.toFixed(2)}`;

export function CartView() {
  // the cart is read from localStorage, so wait until the browser has mounted
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const items = useCartStore((state) => state.items);
  const saved = useCartStore((state) => state.saved);
  const coupon = useCartStore((state) => state.coupon);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const acceptLatest = useCartStore((state) => state.acceptLatest);
  const saveForLater = useCartStore((state) => state.saveForLater);
  const moveToCart = useCartStore((state) => state.moveToCart);
  const removeSaved = useCartStore((state) => state.removeSaved);
  const applyCoupon = useCartStore((state) => state.applyCoupon);
  const removeCoupon = useCartStore((state) => state.removeCoupon);
  const sync = useCartSync(mounted ? items : []);
  const [limitMessages, setLimitMessages] = useState<Record<number, string>>(
    {}
  );
  const [notice, setNotice] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  if (!mounted) {
    return (
      <main className="mx-auto max-w-6xl p-4">
        <p className="py-12 text-center text-gray-500">Loading your cart…</p>
      </main>
    );
  }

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

  function handleSaveForLater(productId: number) {
    const item = items.find((i) => i.productId === productId);
    saveForLater(productId);
    if (item) setNotice(`Saved "${item.title}" for later.`);
  }

  function handleMoveToCart(productId: number) {
    const item = saved.find((i) => i.productId === productId);
    const result = moveToCart(productId);
    if (!item) return;
    if (result === "out-of-stock") {
      setNotice(`"${item.title}" is out of stock right now.`);
    } else if (result === "clamped") {
      setNotice(
        `Moved "${item.title}" to your cart. The quantity was limited to ${item.stock} because of stock.`
      );
    } else {
      setNotice(`Moved "${item.title}" to your cart.`);
    }
  }

  function handleApplyCoupon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rawSubtotal = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    const result = validateCoupon(couponInput, rawSubtotal);
    if (result.ok) {
      applyCoupon(result.coupon);
      setCouponInput("");
      setCouponError("");
    } else {
      setCouponError(result.error);
    }
  }

  const noticeBox = notice ? (
    <p role="status" className="mb-4 rounded-md bg-gray-50 p-3 text-sm">
      {notice}
    </p>
  ) : null;

  const savedSection =
    saved.length > 0 ? (
      <section className="mt-10" aria-labelledby="saved-heading">
        <h2 id="saved-heading" className="mb-4 text-xl font-semibold">
          Saved for later ({saved.length})
        </h2>
        <ul className="space-y-3">
          {saved.map((item) => (
            <li
              key={item.productId}
              className="flex items-center gap-4 rounded-lg border p-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnail}
                alt=""
                className="h-16 w-16 rounded bg-gray-100 object-cover"
              />
              <div className="flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-medium hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-gray-500">
                  {money(item.price)} · {item.quantity} saved
                </p>
                {item.stock <= 0 && (
                  <p className="text-sm text-red-600">Out of stock</p>
                )}
              </div>
              <Button
                variant="outline"
                disabled={item.stock <= 0}
                onClick={() => handleMoveToCart(item.productId)}
              >
                Move to cart
              </Button>
              <button
                type="button"
                onClick={() => removeSaved(item.productId)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
    ) : null;

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl p-4">
        {noticeBox}
        <div className="py-12 text-center">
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
        </div>
        {savedSection}
      </main>
    );
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0);
  const rawSubtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const couponActive = coupon !== null && rawSubtotal >= coupon.minSubtotal;
  const totals = calculateTotals(items, couponActive ? coupon : null);
  const amountToFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount)
  );
  const hasBlockingIssue = items.some((item) => {
    const kind = sync.statuses[item.productId]?.kind;
    return (
      kind === "unavailable" || kind === "out-of-stock" || kind === "changed"
    );
  });

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-6 text-2xl font-bold">Shopping cart ({itemCount})</h1>
      {noticeBox}

      {sync.hasStale && (
        <div
          role="alert"
          className="mb-4 flex items-center justify-between gap-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800"
        >
          <span>
            We couldn&apos;t check the latest prices and stock. Showing your
            saved cart details.
          </span>
          <Button
            variant="outline"
            onClick={sync.retry}
            disabled={sync.isFetching}
          >
            {sync.isFetching ? "Retrying…" : "Retry"}
          </Button>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-[1fr_340px]">
        <ul className="space-y-4">
          {items.map((item) => {
            const status = sync.statuses[item.productId];
            return (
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
                    {money(item.price)} each
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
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
                      <span className="min-w-8 text-center">
                        {item.quantity}
                      </span>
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
                      onClick={() => handleSaveForLater(item.productId)}
                      className="text-sm underline"
                    >
                      Save for later
                    </button>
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

                  {status?.kind === "unavailable" && (
                    <p role="alert" className="text-sm text-red-600">
                      This product is no longer available. Remove it to
                      continue to checkout.
                    </p>
                  )}

                  {status?.kind === "out-of-stock" && (
                    <p role="alert" className="text-sm text-red-600">
                      This product is out of stock. Remove it or save it for
                      later to continue to checkout.
                    </p>
                  )}

                  {status?.kind === "changed" && (
                    <div
                      role="alert"
                      className="rounded-md bg-amber-50 p-3 text-sm text-amber-800"
                    >
                      <ul className="list-disc pl-4">
                        {status.latestPrice !== item.price && (
                          <li>
                            Price changed from {money(item.price)} to{" "}
                            {money(status.latestPrice)}.
                          </li>
                        )}
                        {item.quantity > status.latestStock && (
                          <li>
                            Only {status.latestStock} available now, and you
                            have {item.quantity} in your cart.
                          </li>
                        )}
                      </ul>
                      <Button
                        variant="outline"
                        className="mt-2"
                        onClick={() =>
                          acceptLatest(
                            item.productId,
                            status.latestPrice,
                            status.latestStock
                          )
                        }
                      >
                        Accept changes
                      </Button>
                    </div>
                  )}
                </div>
                <p className="font-semibold">
                  {money(item.price * item.quantity)}
                </p>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit rounded-lg border p-4">
          <h2 className="mb-3 text-lg font-semibold">Order summary</h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal ({itemCount} items)</span>
              <span>{money(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Discount ({coupon?.code})</span>
                <span>−{money(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>
                {totals.shipping === 0 ? "Free" : money(totals.shipping)}
              </span>
            </div>
            {totals.shipping > 0 && (
              <p className="text-xs text-gray-500">
                Add {money(amountToFreeShipping)} more for free shipping.
              </p>
            )}
            <div className="flex justify-between">
              <span>Tax ({Math.round(TAX_RATE * 100)}%)</span>
              <span>{money(totals.tax)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-semibold">
              <span>Total</span>
              <span>{money(totals.total)}</span>
            </div>
          </div>

          <div className="mt-4 border-t pt-4">
            {coupon ? (
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>
                  Coupon <strong>{coupon.code}</strong>: {coupon.description}
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <label htmlFor="coupon" className="sr-only">
                  Coupon code
                </label>
                <Input
                  id="coupon"
                  value={couponInput}
                  placeholder="Coupon code"
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponError("");
                  }}
                />
                <Button type="submit" variant="outline">
                  Apply
                </Button>
              </form>
            )}
            {couponError && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {couponError}
              </p>
            )}
            {coupon && !couponActive && (
              <p role="status" className="mt-2 text-sm text-amber-700">
                Coupon {coupon.code} is paused: it needs a subtotal of at least{" "}
                {money(coupon.minSubtotal)}.
              </p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Try: WELCOME10, SAVE5, FREESHIP
            </p>
          </div>

          <div className="mt-4 border-t pt-4">
            {hasBlockingIssue ? (
              <>
                <Button className="w-full" disabled>
                  Proceed to checkout
                </Button>
                <p role="status" className="mt-2 text-sm text-red-600">
                  Resolve the items marked above to continue.
                </p>
              </>
            ) : (
              <Link
                href="/checkout"
                className="block rounded-md bg-black px-4 py-2 text-center text-sm text-white"
              >
                Proceed to checkout
              </Link>
            )}
          </div>
        </aside>
      </div>

      {savedSection}
    </main>
  );
}