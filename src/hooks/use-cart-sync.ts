import { useQueries } from "@tanstack/react-query";
import {
  ProductNotFoundError,
  fetchProduct,
} from "@/services/product-service";
import { unitPriceOf } from "@/lib/cart-pricing";
import type { CartItem } from "@/types/cart";

export type LineStatus =
  | { kind: "checking" }
  | { kind: "ok" }
  | { kind: "stale" }
  | { kind: "unavailable" }
  | { kind: "out-of-stock" }
  | { kind: "changed"; latestPrice: number; latestStock: number };

export function useCartSync(items: CartItem[]) {
  const results = useQueries({
    queries: items.map((item) => ({
      queryKey: ["product", item.productId],
      queryFn: () => fetchProduct(item.productId),
      staleTime: 0,
      retry: (failureCount: number, error: Error) =>
        !(error instanceof ProductNotFoundError) && failureCount < 1,
    })),
  });

  const statuses: Record<number, LineStatus> = {};

  items.forEach((item, index) => {
    const result = results[index];

    if (!result) {
      statuses[item.productId] = { kind: "checking" };
      return;
    }

    if (result.isError) {
      statuses[item.productId] =
        result.error instanceof ProductNotFoundError
          ? { kind: "unavailable" }
          : { kind: "stale" };
      return;
    }

    if (!result.data) {
      statuses[item.productId] = { kind: "checking" };
      return;
    }

    const latest = result.data;

    if (latest.stock <= 0) {
      statuses[item.productId] = { kind: "out-of-stock" };
      return;
    }

    const latestPrice = unitPriceOf(latest.price, latest.discountPercentage);
    if (latestPrice !== item.price || item.quantity > latest.stock) {
      statuses[item.productId] = {
        kind: "changed",
        latestPrice,
        latestStock: latest.stock,
      };
      return;
    }

    statuses[item.productId] = { kind: "ok" };
  });

  const hasStale = Object.values(statuses).some(
    (status) => status.kind === "stale"
  );
  const isFetching = results.some((result) => result.isFetching);

  const retry = () => {
    results.forEach((result) => {
      if (result.isError) {
        void result.refetch();
      }
    });
  };

  return { statuses, hasStale, isFetching, retry };
}