export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  tags: string[];
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface Category {
  slug: string;
  name: string;
}

export type ProductSort = "default" | "price-asc" | "price-desc" | "rating-desc";

export interface ProductQuery {
  search: string;
  category: string;
  sort: ProductSort;
  page: number;
}