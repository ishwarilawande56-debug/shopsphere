// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AddToCart } from "@/features/cart/add-to-cart";
import { useCartStore } from "@/store/cart-store";
import type { Product } from "@/types/product";

const product = (stock: number): Product => ({
  id: 7, title: "Test Lamp", description: "", category: "home-decoration",
  price: 20, discountPercentage: 10, rating: 4, stock, tags: [], thumbnail: "", images: [],
});

beforeEach(() => useCartStore.setState({ items: [] }));
afterEach(cleanup);

describe("AddToCart", () => {
  it("adds the product to the cart and confirms it", () => {
    render(<AddToCart product={product(5)} />);
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    expect(screen.getByRole("status").textContent).toContain("Added 1 to cart");
    expect(useCartStore.getState().items[0]).toMatchObject({ productId: 7, quantity: 1, price: 18 });
  });

  it("does not allow more than the stock", () => {
    render(<AddToCart product={product(1)} />);
    const plus = screen.getByRole("button", { name: "Increase quantity" }) as HTMLButtonElement;
    expect(plus.disabled).toBe(true);
  });

  it("disables the button when the product is out of stock", () => {
    render(<AddToCart product={product(0)} />);
    const button = screen.getByRole("button", { name: "Out of stock" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});
