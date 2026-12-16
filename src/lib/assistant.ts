// Rule-based intent parsing (PRD 7). No language model.
import type { Product } from "@/types/product";

export interface Intent {
  category?: string;
  keyword?: string;
  color?: string;
  maxPrice?: number;
  minPrice?: number;
  minRating?: number;
  likeId?: number;
}

const INR_PER_USD = 85;

const TOPICS: [RegExp, Intent][] = [
  [/head ?phones?|ear ?phones?|airpods/, { keyword: "airpods|headphone|earphone" }],
  [/wom[ae]n'?s? shoes|shoes for wom/, { category: "womens-shoes" }],
  [/\bmen'?s? shoes|shoes for men\b/, { category: "mens-shoes" }],
  [/\bshirts?\b/, { category: "mens-shirts" }],
  [/\bdress/, { category: "womens-dresses" }],
  [/\bbags?\b|handbag/, { category: "womens-bags" }],
  [/laptop/, { category: "laptops" }],
  [/smartphone|\bphones?\b|mobile/, { category: "smartphones" }],
  [/skin ?-?care/, { category: "skin-care" }],
  [/beauty|makeup/, { category: "beauty" }],
  [/perfume|fragrance/, { category: "fragrances" }],
  [/furniture|chair|sofa/, { category: "furniture" }],
  [/grocer|food/, { category: "groceries" }],
  [/sunglass/, { category: "sunglasses" }],
  [/watch/, { keyword: "watch" }],
  [/kitchen/, { category: "kitchen-accessories" }],
];

// returns null when the message cannot be understood
export function parseIntent(message: string, last: Intent, shown: Product[]): Intent | null {
  const text = message.toLowerCase();

  const like = text.match(/like the (first|second|third|1st|2nd|3rd)/);
  if (like) {
    const index = ["first", "second", "third", "1st", "2nd", "3rd"].indexOf(like[1]) % 3;
    return shown[index] ? { likeId: shown[index].id } : null;
  }

  const topic = TOPICS.find(([re]) => re.test(text))?.[1];
  // a new topic keeps only the price band
  const next: Intent = topic ? { maxPrice: last.maxPrice, ...topic } : { ...last, likeId: undefined };
  let understood = !!topic;

  const price = text.match(/(?:under|below|less than|within)\s*(₹|rs\.?|\$)?\s*([\d,]+)\s*(rupees|rs)?/);
  if (price) {
    const rupees = /₹|rs|rupees/.test(`${price[1] ?? ""}${price[3] ?? ""}`);
    next.maxPrice = Number(price[2].replace(/,/g, "")) / (rupees ? INR_PER_USD : 1);
    next.minPrice = undefined;
    understood = true;
  }
  const prices = shown.map((p) => p.price).sort((a, b) => a - b);
  const median = prices[Math.floor(prices.length / 2)];
  if (median && /cheaper|less expensive/.test(text)) {
    next.maxPrice = median - 0.01;
    next.minPrice = undefined;
    understood = true;
  } else if (median && /more expensive|premium/.test(text)) {
    next.minPrice = median + 0.01;
    next.maxPrice = undefined;
    understood = true;
  }
  if (/rating|rated|best/.test(text)) {
    next.minRating = Math.min(4.8, last.minRating ? last.minRating + 0.3 : 4);
    understood = true;
  }
  const color = text.match(/\b(blue|red|black|white|green|pink)\b/)?.[1];
  if (color) {
    next.color = color;
    understood = true;
  }
  return understood ? next : null;
}

export function search(all: Product[], intent: Intent): Product[] {
  const seed = all.find((p) => p.id === intent.likeId);
  return all
    .filter((p) =>
      seed
        ? p.id !== seed.id && p.category === seed.category
        : (!intent.category || p.category === intent.category) &&
          (!intent.keyword || new RegExp(intent.keyword, "i").test(p.title)) &&
          (!intent.color || new RegExp(`\\b${intent.color}\\b`, "i").test(`${p.title} ${p.description}`))
    )
    .filter((p) => p.price <= (intent.maxPrice ?? Infinity) && p.price >= (intent.minPrice ?? 0) && p.rating >= (intent.minRating ?? 0))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3);
}

export function describe(i: Intent): string {
  return [
    i.likeId && "similar items",
    i.category ?? (i.keyword && i.keyword.split("|")[0]),
    i.color,
    i.maxPrice && `under $${i.maxPrice.toFixed(0)}`,
    i.minPrice && `over $${i.minPrice.toFixed(0)}`,
    i.minRating && `rating ${i.minRating.toFixed(1)}+`,
  ].filter(Boolean).join(", ");
}
