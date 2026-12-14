"use client";

import { useMounted } from "@/hooks/use-mounted";
import { unitPriceOf } from "@/lib/cart-pricing";
import { useWishlistStore } from "@/store/wishlist-store";
import type { Product } from "@/types/product";

interface WishlistButtonProps {
  product: Pick<
    Product,
    "id" | "title" | "thumbnail" | "category" | "tags" | "price" | "discountPercentage"
  >;
  showLabel?: boolean;
}

export function WishlistButton({ product, showLabel = false }: WishlistButtonProps) {
  const mounted = useMounted();
  const inList = useWishlistStore((state) =>
    state.items.some((item) => item.productId === product.id)
  );
  const toggle = useWishlistStore((state) => state.toggle);
  const active = mounted && inList;

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={
        active
          ? `Remove ${product.title} from wishlist`
          : `Add ${product.title} to wishlist`
      }
      onClick={() =>
        toggle({
          productId: product.id,
          title: product.title,
          thumbnail: product.thumbnail,
          category: product.category,
          tags: product.tags,
          price: unitPriceOf(product.price, product.discountPercentage),
        })
      }
      className={`flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-sm shadow ${
        active ? "text-red-600" : "text-gray-700"
      }`}
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {active ? "♥" : "♡"}
      </span>
      {showLabel && <span>{active ? "Saved to wishlist" : "Add to wishlist"}</span>}
    </button>
  );
}
