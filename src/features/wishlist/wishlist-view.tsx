"use client";

import { useState } from "react";
import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { fetchProduct } from "@/services/product-service";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useMounted } from "@/hooks/use-mounted";
import { unitPriceOf } from "@/lib/cart-pricing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const money = (value: number) => `$${value.toFixed(2)}`;

export function WishlistView() {
  const mounted = useMounted();
  const items = useWishlistStore((state) => state.items);
  const remove = useWishlistStore((state) => state.remove);
  const addItem = useCartStore((state) => state.addItem);
  const [notice, setNotice] = useState("");

  const visible = mounted ? items : [];

  // look up the current price and stock, because they can change over time
  const results = useQueries({
    queries: visible.map((item) => ({
      queryKey: ["product", item.productId],
      queryFn: () => fetchProduct(item.productId),
    })),
  });

  if (!mounted) {
    return (
      <main className="mx-auto max-w-6xl p-4">
        <p className="py-12 text-center text-gray-500">Loading your wishlist…</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-6xl p-4 py-16 text-center">
        <h1 className="mb-2 text-2xl font-bold">Your wishlist is empty</h1>
        <p className="mb-6 text-gray-500">
          Tap the heart on any product to save it here.
        </p>
        <Link
          href="/"
          className="rounded-md bg-black px-4 py-2 text-sm text-white"
        >
          Browse products
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-6 text-2xl font-bold">Wishlist ({items.length})</h1>

      {notice && (
        <p role="status" className="mb-4 rounded-md bg-gray-50 p-3 text-sm">
          {notice}
        </p>
      )}

      <ul className="space-y-4">
        {visible.map((item, index) => {
          const result = results[index];
          const live = result?.data;
          const unavailable = result?.isError === true;
          const price = live
            ? unitPriceOf(live.price, live.discountPercentage)
            : item.price;
          const stock = live?.stock;
          const outOfStock = unavailable || (live !== undefined && live.stock <= 0);

          function moveToCart() {
            if (!live || live.stock <= 0) return;
            addItem(
              {
                productId: item.productId,
                title: item.title,
                thumbnail: item.thumbnail,
                price,
                stock: live.stock,
              },
              1
            );
            remove(item.productId);
            setNotice(`Moved "${item.title}" to your cart.`);
          }

          return (
            <li
              key={item.productId}
              className="flex flex-wrap items-center gap-4 rounded-lg border p-3"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnail}
                alt=""
                className={`h-20 w-20 rounded bg-gray-100 object-cover ${
                  outOfStock ? "opacity-50" : ""
                }`}
              />
              <div className="min-w-48 flex-1">
                <Link
                  href={`/products/${item.productId}`}
                  className="font-medium hover:underline"
                >
                  {item.title}
                </Link>
                <p className="text-sm">
                  {money(price)}
                  {price !== item.price && (
                    <span className="ml-2 text-gray-500">
                      (was {money(item.price)} when you saved it)
                    </span>
                  )}
                </p>
                <div className="mt-1">
                  {unavailable && (
                    <Badge variant="destructive">No longer available</Badge>
                  )}
                  {live && live.stock <= 0 && (
                    <Badge variant="destructive">Out of stock</Badge>
                  )}
                  {live && live.stock > 0 && live.stock <= 5 && (
                    <Badge variant="secondary">Only {stock} left</Badge>
                  )}
                  {live && live.stock > 5 && (
                    <Badge variant="secondary">In stock</Badge>
                  )}
                  {!live && !unavailable && (
                    <span className="text-xs text-gray-500">
                      Checking price and stock…
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                disabled={outOfStock || !live}
                onClick={moveToCart}
              >
                Move to cart
              </Button>
              <button
                type="button"
                onClick={() => remove(item.productId)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
