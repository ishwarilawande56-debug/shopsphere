// Rule-based recommendation engine. Pure TypeScript: no React, no fetching.
import type { Product } from "@/types/product";

export interface Signals {
  cartIds: number[];
  orderedIds: number[];
  currentId?: number;
}

interface Context {
  catalogue: Product[];
  current?: Product;
  cart: Product[];
  ordered: Product[];
}

export interface Rail {
  id: string;
  title: string;
  reason: string;
  products: Product[];
}

interface Strategy {
  id: string;
  title: string;
  reason: string;
  // higher score = better match, 0 = do not show
  score: (product: Product, context: Context) => number;
}

const sharedTags = (a: Product, others: Product[]) =>
  a.tags.filter((tag) => others.some((o) => o.tags.includes(tag))).length;

const sameCategory = (a: Product, others: Product[]) =>
  others.some((o) => o.category === a.category);

const STRATEGIES: Strategy[] = [
  {
    id: "similar",
    title: "Similar products",
    reason: "Same category or tags as this item",
    score: (p, { current }) =>
      current && (sameCategory(p, [current]) || sharedTags(p, [current]) > 0)
        ? (sameCategory(p, [current]) ? 10 : 0) +
          sharedTags(p, [current]) * 3 +
          p.rating
        : 0,
  },
  {
    id: "same-brand",
    title: "More from this brand",
    reason: "Made by the same brand",
    score: (p, { current }) =>
      current?.brand && p.brand === current.brand ? p.rating : 0,
  },
  {
    id: "price-range",
    title: "In the same price range",
    reason: "Within 25% of this price, same category",
    score: (p, { current }) =>
      current &&
      p.category === current.category &&
      Math.abs(p.price - current.price) <= current.price * 0.25
        ? p.rating
        : 0,
  },
  {
    id: "cart-addons",
    title: "Goes with your cart",
    reason: "Lower-priced items related to your cart",
    score: (p, { cart }) =>
      cart.length > 0 &&
      sameCategory(p, cart) &&
      p.price <= Math.max(...cart.map((c) => c.price))
        ? sharedTags(p, cart) * 3 + p.rating
        : 0,
  },
  {
    id: "past-orders",
    title: "Based on your orders",
    reason: "Related to things you ordered",
    score: (p, { ordered }) =>
      sameCategory(p, ordered) ? sharedTags(p, ordered) * 3 + p.rating : 0,
  },
  {
    id: "top-rated",
    title: "Top rated",
    reason: "Rated 4.5 or higher",
    score: (p) => (p.rating >= 4.5 ? p.rating : 0),
  },
  {
    id: "best-deals",
    title: "Best deals",
    reason: "15% off or more",
    score: (p) => (p.discountPercentage >= 15 ? p.discountPercentage : 0),
  },
  {
    id: "budget",
    title: "Under $20",
    reason: "Good ratings at a low price",
    score: (p) => (p.price < 20 ? p.rating : 0),
  },
  {
    id: "selling-fast",
    title: "Selling fast",
    reason: "Only a few left in stock",
    score: (p) => (p.stock <= 10 ? p.rating : 0),
  },
];

export function getRecommendations(
  catalogue: Product[],
  signals: Signals,
  maxRails = 3,
  perRail = 4
): Rail[] {
  const find = (ids: number[]) => catalogue.filter((p) => ids.includes(p.id));
  const context: Context = {
    catalogue,
    current: catalogue.find((p) => p.id === signals.currentId),
    cart: find(signals.cartIds),
    ordered: find(signals.orderedIds),
  };

  // never recommend what is on screen or already in the cart,
  // and never repeat a product across rails
  const used = new Set<number>(signals.cartIds);
  if (signals.currentId) used.add(signals.currentId);

  const rails: Rail[] = [];
  for (const { id, title, reason, score } of STRATEGIES) {
    if (rails.length >= maxRails) break;
    const products = catalogue
      .filter((p) => p.stock > 0 && !used.has(p.id))
      .map((product) => ({ product, value: score(product, context) }))
      .filter((entry) => entry.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, perRail)
      .map((entry) => entry.product);

    if (products.length === 0) continue;
    products.forEach((p) => used.add(p.id));
    rails.push({ id, title, reason, products });
  }
  return rails;
}
