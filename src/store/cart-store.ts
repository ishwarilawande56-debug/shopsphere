import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/cart";

export type AddResult = "added" | "clamped" | "out-of-stock";
export type QuantityResult = "ok" | "clamped";

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "quantity">, quantity: number) => AddResult;
  setQuantity: (productId: number, quantity: number) => QuantityResult;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item, quantity) => {
        if (item.stock <= 0) return "out-of-stock";

        const existing = get().items.find((i) => i.productId === item.productId);
        const wanted = (existing?.quantity ?? 0) + quantity;
        const finalQuantity = Math.min(wanted, item.stock);

        if (existing) {
          set({
            items: get().items.map((i) =>
              i.productId === item.productId
                ? { ...i, ...item, quantity: finalQuantity }
                : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, quantity: finalQuantity }] });
        }

        return wanted > item.stock ? "clamped" : "added";
      },

      setQuantity: (productId, quantity) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return "ok";

        const finalQuantity = Math.min(Math.max(1, quantity), item.stock);
        set({
          items: get().items.map((i) =>
            i.productId === productId ? { ...i, quantity: finalQuantity } : i
          ),
        });

        return quantity > item.stock ? "clamped" : "ok";
      },

      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),

      clearCart: () => set({ items: [] }),
    }),
    { name: "shopsphere-cart" }
  )
);