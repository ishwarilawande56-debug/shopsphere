import { describe, expect, it } from "vitest";
import { getRecommendations, type Signals } from "@/lib/recommendations";
import type { Product } from "@/types/product";

const make = (id: number, category: string, tags: string[], rating = 4, stock = 20): Product => ({
  id, title: `P${id}`, description: "", category, price: 20, discountPercentage: 5,
  rating, stock, tags, thumbnail: "", images: [],
});
const catalogue = [
  make(1, "beauty", ["lipstick"]), make(2, "beauty", ["lipstick"]),
  make(3, "beauty", ["nails"]), make(4, "laptops", ["pc"]), make(5, "beauty", ["x"], 4, 0),
];
const none: Signals = { viewedIds: [], wishlistIds: [], cartIds: [], orders: [] };

describe("getRecommendations", () => {
  it("shows similar products and never the current one", () => {
    const rails = getRecommendations(catalogue, { ...none, currentId: 1 });
    expect(rails[0].id).toBe("similar");
    const ids = rails.flatMap((r) => r.products.map((p) => p.id));
    expect(ids).not.toContain(1);
    expect(ids).not.toContain(4);
  });
  it("hides out-of-stock products", () => {
    const ids = getRecommendations(catalogue, { ...none, currentId: 1 }).flatMap((r) => r.products.map((p) => p.id));
    expect(ids).not.toContain(5);
  });
  it("falls back to trending for a new visitor", () => {
    expect(getRecommendations(catalogue, none)[0].id).toBe("trending");
  });
  it("leaves cart items out", () => {
    const ids = getRecommendations(catalogue, { ...none, cartIds: [2] }).flatMap((r) => r.products.map((p) => p.id));
    expect(ids).not.toContain(2);
  });
});
