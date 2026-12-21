import { describe, expect, it } from "vitest";
import { parseIntent } from "@/lib/assistant";
import type { Product } from "@/types/product";

const shown = [10, 20, 30].map((price, i) => ({ id: i + 1, price }) as Product);

describe("parseIntent", () => {
  it("reads a topic and converts a rupee budget to dollars", () => {
    const intent = parseIntent("headphones under 5000 rupees", {}, [])!;
    expect(intent.keyword).toContain("airpods");
    expect(intent.maxPrice).toBeCloseTo(5000 / 85, 1);
  });
  it("keeps the topic when the user asks for cheaper", () => {
    const intent = parseIntent("something cheaper", { category: "laptops" }, shown)!;
    expect(intent.category).toBe("laptops");
    expect(intent.maxPrice).toBeCloseTo(19.99, 2);
  });
  it("returns null when the message is not understood", () => {
    expect(parseIntent("hmm not sure", {}, [])).toBeNull();
  });
});
