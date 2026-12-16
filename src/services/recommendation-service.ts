import { getRecommendations, type Rail, type Signals } from "@/lib/recommendations";
import type { Product, ProductsResponse } from "@/types/product";

// Provider boundary (PRD 6.4): a real ML provider can replace the mock one.
export interface RecommendationProvider {
  recommend(catalogue: Product[], signals: Signals): Rail[];
}
export const provider: RecommendationProvider = { recommend: getRecommendations };

export async function fetchCatalogue() {
  const res = await fetch("https://dummyjson.com/products?limit=0");
  if (!res.ok) throw new Error("Could not load recommendations");
  return ((await res.json()) as ProductsResponse).products;
}
