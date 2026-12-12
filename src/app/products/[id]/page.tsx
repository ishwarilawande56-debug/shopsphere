import { Suspense } from "react";
import { ProductDetail } from "@/features/products/product-detail";

export default function ProductPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Loading…</p>}>
      <ProductDetail />
    </Suspense>
  );
}