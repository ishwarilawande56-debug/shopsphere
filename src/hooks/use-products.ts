import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchCategories, fetchProducts } from "@/services/product-service";
import type { ProductQuery } from "@/types/product";

export function useProducts(query: ProductQuery) {
  return useQuery({
    queryKey: ["products", query],
    queryFn: () => fetchProducts(query),
    placeholderData: keepPreviousData,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
    staleTime: 60 * 60 * 1000,
  });
}