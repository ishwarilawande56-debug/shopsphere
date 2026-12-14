"use client";

import Link from "next/link";
import { useMounted } from "@/hooks/use-mounted";
import { useRecentlyViewedStore } from "@/store/recently-viewed-store";

export function RecentlyViewedRail() {
  const mounted = useMounted();
  const items = useRecentlyViewedStore((state) => state.items);
  const clear = useRecentlyViewedStore((state) => state.clear);

  // nothing to show for a first-time visitor, so the rail stays hidden
  if (!mounted || items.length === 0) return null;

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="mx-auto max-w-6xl px-4 pt-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="recently-viewed-heading" className="text-lg font-semibold">
          Recently viewed
        </h2>
        <button type="button" onClick={clear} className="text-sm underline">
          Clear
        </button>
      </div>
      <ul className="flex gap-3 overflow-x-auto pb-2">
        {items.slice(0, 8).map((item) => (
          <li key={item.productId} className="w-36 shrink-0">
            <Link href={`/products/${item.productId}`} className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.thumbnail}
                alt=""
                loading="lazy"
                className="aspect-square w-full rounded-lg bg-gray-100 object-cover"
              />
              <p className="mt-1 line-clamp-1 text-sm font-medium">
                {item.title}
              </p>
              <p className="text-sm text-gray-600">${item.price.toFixed(2)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
