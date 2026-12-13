
"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/product";

export function AddToCart({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const unitPrice =
    Math.round(product.price * (1 - product.discountPercentage / 100) * 100) /
    100;

  if (product.stock <= 0) {
    return (
      <div>
        <Button disabled>Out of stock</Button>
        <p className="mt-1 text-sm text-gray-500">
          This item is currently unavailable.
        </p>
      </div>
    );
  }

  function handleAdd() {
    const result = addItem(
      {
        productId: product.id,
        title: product.title,
        thumbnail: product.thumbnail,
        price: unitPrice,
        stock: product.stock,
      },
      quantity
    );
    const inCart =
      useCartStore
        .getState()
        .items.find((item) => item.productId === product.id)?.quantity ?? 0;

    if (result === "clamped") {
      setMessage(
        `Only ${product.stock} available, so the cart quantity was limited to ${product.stock}.`
      );
    } else {
      setMessage(
        `Added ${quantity} to cart. You now have ${inCart} of this item.`
      );
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <div
          role="group"
          aria-label="Quantity"
          className="flex items-center rounded-md border"
        >
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => q - 1)}
            className="px-3 py-2 disabled:opacity-40"
          >
            −
          </button>
          <span className="min-w-8 text-center" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= product.stock}
            onClick={() => setQuantity((q) => q + 1)}
            className="px-3 py-2 disabled:opacity-40"
          >
            +
          </button>
        </div>
        <Button onClick={handleAdd}>Add to cart</Button>
      </div>
      {message && (
        <p role="status" className="text-sm text-gray-600">
          {message}{" "}
          <Link href="/cart" className="underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}