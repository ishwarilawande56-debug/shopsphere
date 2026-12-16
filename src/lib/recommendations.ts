// Mock recommendation engine (PRD 6): pure scoring and strategies, no React.
import type { Product } from "@/types/product";

export interface Signals {
  currentId?: number;
  viewedIds: number[];
  wishlistIds: number[];
  cartIds: number[];
  orders: number[][];
}

export interface Rail {
  id: string;
  title: string;
  products: Product[];
}

// every component is 0-1 before weighting (document these in README)
export const WEIGHTS = { category: 3, price: 2, tags: 2, rating: 1, viewed: 1.5, wishlist: 1.5, cart: 1.5 };

const related = (p: Product, list: Product[]) =>
  list.length === 0
    ? 0
    : list.filter((o) => o.category === p.category || o.tags.some((t) => p.tags.includes(t))).length / list.length;

export function getRecommendations(all: Product[], s: Signals, maxRails = 3): Rail[] {
  const pick = (ids: number[]) =>
    ids.flatMap((id) => all.find((p) => p.id === id) ?? []);
  const current = all.find((p) => p.id === s.currentId);
  const viewed = pick(s.viewedIds);
  const wishlist = pick(s.wishlistIds);
  const cart = pick(s.cartIds);
  const bought = pick(s.orders.flat());
  const seeds = current ? [current] : [...viewed, ...wishlist, ...cart, ...bought];
  const avgPrice = seeds.length ? seeds.reduce((t, p) => t + p.price, 0) / seeds.length : 0;

  const score = (p: Product) =>
    WEIGHTS.category * (seeds.length ? seeds.filter((x) => x.category === p.category).length / seeds.length : 0) +
    WEIGHTS.price * (avgPrice ? Math.max(0, 1 - Math.abs(p.price - avgPrice) / avgPrice) : 0) +
    WEIGHTS.tags * (p.tags.length ? p.tags.filter((t) => seeds.some((x) => x.tags.includes(t))).length / p.tags.length : 0) +
    WEIGHTS.rating * (p.rating / 5) +
    WEIGHTS.viewed * related(p, viewed) +
    WEIGHTS.wishlist * related(p, wishlist) +
    WEIGHTS.cart * related(p, cart);

  const together = new Set(
    s.orders.filter((o) => current && o.includes(current.id)).flat()
  );
  const topCategory = viewed[0]?.category;

  type Strategy = [string, string, boolean, (p: Product) => boolean, ((p: Product) => number)?];
  // order = priority. Recently Viewed (strategy 1) has its own rail.
  const strategies: Strategy[] = [
    ["similar", "Similar Products", !!current, (p) => p.category === current?.category || p.tags.some((t) => current?.tags.includes(t))],
    ["bought-together", "Frequently Bought Together", together.size > 1, (p) => together.has(p.id)],
    ["cart", "Goes With Your Cart", !current && cart.length > 0, (p) => related(p, cart) > 0],
    ["for-you", "Recommended For You", !current && seeds.length > 0, () => true],
    ["wishlist", "Inspired By Your Wishlist", !current && wishlist.length > 0, (p) => related(p, wishlist) > 0],
    ["category", `Because You Viewed ${viewed[0]?.title ?? ""}`, !current && !!topCategory, (p) => p.category === topCategory],
    ["price", "In Your Price Range", !current && avgPrice > 0, (p) => Math.abs(p.price - avgPrice) <= avgPrice * 0.3],
    // mock popularity: rating plus discount
    ["trending", "Trending Products", !current, () => true, (p) => p.rating * 20 + p.discountPercentage],
  ];

  const used = new Set([...s.cartIds, s.currentId ?? -1]);
  const rails: Rail[] = [];
  for (const [id, title, active, match, rank = score] of strategies) {
    if (!active || rails.length >= maxRails) continue;
    const products = all
      .filter((p) => p.stock > 0 && !used.has(p.id) && match(p))
      .sort((a, b) => rank(b) - rank(a))
      .slice(0, 4);
    if (!products.length) continue;
    products.forEach((p) => used.add(p.id));
    rails.push({ id, title, products });
  }
  return rails;
}
