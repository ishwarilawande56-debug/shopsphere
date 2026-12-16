import type { ProductsResponse } from "@/types/product";

// limit=0 asks DummyJSON for the whole catalogue
export async function fetchCatalogue() {
  const res = await fetch("https://dummyjson.com/products?limit=0");
  if (!res.ok) throw new Error("Could not load recommendations");
  return ((await res.json()) as ProductsResponse).products;
}
