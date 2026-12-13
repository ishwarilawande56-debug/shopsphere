import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Coupon } from "@/types/cart";

export type AddResult = "added" | "clamped" | "out-of-stock";
export type QuantityResult = "ok" | "clamped";
export type MoveResult = "moved" | "clamped" | "out-of-stock";

interface CartState {
  items: CartItem[];
  saved: CartItem[];
  coupon: Coupon | null;
  addItem: (item: Omit<CartItem, "quantity">, quantity: number) => AddResult;
  setQuantity: (productId: number, quantity: number) => QuantityResult;
  removeItem: (productId: number) => void;
  acceptLatest: (productId: number, price: number, stock: number) => void;
  saveForLater: (productId: number) => void;
  moveToCart: (productId: number) => MoveResult;
  removeSaved: (productId: number) => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      saved: [],
      coupon: null,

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

      acceptLatest: (productId, price, stock) =>
        set({
          items: get().items.map((i) =>
            i.productId === productId
              ? {
                  ...i,
                  price,
                  stock,
                  quantity: Math.max(1, Math.min(i.quantity, stock)),
                }
              : i
          ),
        }),

      saveForLater: (productId) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return;
        set({
          items: get().items.filter((i) => i.productId !== productId),
          saved: [...get().saved.filter((i) => i.productId !== productId), item],
        });
      },

      moveToCart: (productId) => {
        const item = get().saved.find((i) => i.productId === productId);
        if (!item || item.stock <= 0) return "out-of-stock";

        const existing = get().items.find((i) => i.productId === productId);
        const wanted = (existing?.quantity ?? 0) + item.quantity;
        const finalQuantity = Math.min(wanted, item.stock);

        set({
          saved: get().saved.filter((i) => i.productId !== productId),
          items: existing
            ? get().items.map((i) =>
                i.productId === productId ? { ...i, quantity: finalQuantity } : i
              )
            : [...get().items, { ...item, quantity: finalQuantity }],
        });

        return wanted > item.stock ? "clamped" : "moved";
      },

      removeSaved: (productId) =>
        set({ saved: get().saved.filter((i) => i.productId !== productId) }),

      applyCoupon: (coupon) => set({ coupon }),
      removeCoupon: () => set({ coupon: null }),
      clearCart: () => set({ items: [], coupon: null }),
    }),
    { name: "shopsphere-cart" }
  )
);