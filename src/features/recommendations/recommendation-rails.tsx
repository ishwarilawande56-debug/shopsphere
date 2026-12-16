"use client";

import { useMounted } from "@/hooks/use-mounted";
import { useRecommendations } from "@/hooks/use-recommendations";
import { ProductCard } from "@/features/products/product-card";
import { Button } from "@/components/ui/button";

export function RecommendationRails({ currentId }: { currentId?: number }) {
  const mounted = useMounted();
  const { rails, isPending, isError, refetch } = useRecommendations(currentId);

  if (!mounted || isPending) {
    return (
      <p className="p-4 text-center text-sm text-gray-500">
        Loading recommendations…
      </p>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="p-4 text-center text-sm">
        <p className="mb-2">Could not load recommendations.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4">
      {rails.map((rail) => (
        <section key={rail.id} aria-labelledby={`rail-${rail.id}`}>
          <h2 id={`rail-${rail.id}`} className="text-xl font-semibold">
            {rail.title}
          </h2>
          <p className="mb-3 text-sm text-gray-500">{rail.reason}</p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {rail.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
