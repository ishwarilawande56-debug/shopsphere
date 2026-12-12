"use client";

import { useState } from "react";
import { useCategories, useProducts } from "@/hooks/use-products";
import { useDebounce } from "@/hooks/use-debounce";
import { PAGE_SIZE } from "@/services/product-service";
import { ProductCard } from "@/features/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductSort } from "@/types/product";

const selectClass =
  "h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm";

export function ProductList() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<ProductSort>("default");
  const [page, setPage] = useState(1);

  const search = useDebounce(searchText.trim());
  const { data, isPending, isError, isFetching, refetch } = useProducts({
    search,
    category,
    sort,
    page,
  });
  const { data: categories } = useCategories();

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;

  return (
    <section className="mx-auto max-w-6xl p-4">
      <div className="mb-6 grid gap-3 md:grid-cols-[1fr_220px_200px]">
        <div>
          <label htmlFor="search" className="sr-only">
            Search products
          </label>
          <Input
            id="search"
            type="search"
            placeholder="Search products..."
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div>
          <label htmlFor="category" className="sr-only">
            Category
          </label>
          <select
            id="category"
            className={selectClass}
            value={category}
            disabled={search !== ""}
            title={search !== "" ? "Search looks in all categories" : undefined}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All categories</option>
            {categories?.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">
            Sort by
          </label>
          <select
            id="sort"
            className={selectClass}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as ProductSort);
              setPage(1);
            }}
          >
            <option value="default">Sort: Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating-desc">Rating: high to low</option>
          </select>
        </div>
      </div>

      {isPending && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="py-12 text-center">
          <p className="mb-3 text-red-600">Could not load products.</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      )}

      {data && data.products.length === 0 && (
        <p className="py-12 text-center text-gray-500">
          No products found. Try a different search.
        </p>
      )}

      {data && data.products.length > 0 && (
        <>
          <div
            className={`grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 ${
              isFetching ? "opacity-60" : ""
            }`}
          >
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </section>
  );
}