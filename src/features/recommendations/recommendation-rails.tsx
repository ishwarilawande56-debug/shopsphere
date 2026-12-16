"use client";

import { useMounted } from "@/hooks/use-mounted";
import { useRecommendations } from "@/hooks/use-recommendations";
import { ProductCard } from "@/features/products/product-card";
import { Button } from "@/components/ui/button";

export function RecommendationRails({ currentId }: { currentId?: number }) {
  const mounted = useMounted();
  const { rails, isPending, isError, refetch } = useRecommendations(currentId);

  if (!mounted || isPending) return <p className="p-4 text-center text-sm">Loading recommendations…</p>;
  if (isError)
    return (
      <div role="alert" className="p-4 text-center">
        <Button variant="outline" onClick={() => refetch()}>Retry recommendations</Button>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4">
      {rails.map((rail) => (
        <section key={rail.id}>
          <h2 className="mb-3 text-xl font-semibold">{rail.title}</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {rail.products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
