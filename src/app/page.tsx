import { ProductList } from "@/features/products/product-list";
import { RecentlyViewedRail } from "@/features/products/recently-viewed-rail";
import { RecommendationRails } from "@/features/recommendations/recommendation-rails";

export default function HomePage() {
  return (
    <main>
      <section className="bg-gray-50 px-4 py-12 text-center">
        <h1 className="text-3xl font-bold">ShopSphere AI</h1>
        <p className="mt-2 text-gray-600">
          Personalized shopping, powered by intelligence
        </p>
      </section>
      <RecentlyViewedRail />
      <ProductList />
      <RecommendationRails />
    </main>
  );
}