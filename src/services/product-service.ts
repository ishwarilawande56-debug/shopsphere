import type {
  Category,
  ProductDetail,
  ProductQuery,
  ProductsResponse,
} from "@/types/product";

const BASE_URL = "https://dummyjson.com";
export const PAGE_SIZE = 12;

export class ProductNotFoundError extends Error {
  constructor() {
    super("Product not found");
    this.name = "ProductNotFoundError";
  }
}

const SORT_PARAMS = {
  "price-asc": { sortBy: "price", order: "asc" },
  "price-desc": { sortBy: "price", order: "desc" },
  "rating-desc": { sortBy: "rating", order: "desc" },
} as const;

export async function fetchProducts(
  query: ProductQuery
): Promise<ProductsResponse> {
  const params = new URLSearchParams({
    limit: String(PAGE_SIZE),
    skip: String((query.page - 1) * PAGE_SIZE),
  });

  if (query.sort !== "default") {
    const sort = SORT_PARAMS[query.sort];
    params.set("sortBy", sort.sortBy);
    params.set("order", sort.order);
  }

  let path = "/products";
  if (query.search) {
    path = "/products/search";
    params.set("q", query.search);
  } else if (query.category) {
    path = `/products/category/${encodeURIComponent(query.category)}`;
  }

  const res = await fetch(`${BASE_URL}${path}?${params.toString()}`);
  if (!res.ok) {
    throw new Error("Could not load products");
  }
  return (await res.json()) as ProductsResponse;
}

export async function fetchProduct(id: number): Promise<ProductDetail> {
  const res = await fetch(`${BASE_URL}/products/${id}`);
  if (res.status === 404) {
    throw new ProductNotFoundError();
  }
  if (!res.ok) {
    throw new Error("Could not load product");
  }
  return (await res.json()) as ProductDetail;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${BASE_URL}/products/categories`);
  if (!res.ok) {
    throw new Error("Could not load categories");
  }
  const data = (await res.json()) as Category[];
  return data.map(({ slug, name }) => ({ slug, name }));
}