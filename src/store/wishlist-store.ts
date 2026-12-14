import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface WishlistItem {
  productId: number;
  title: string;
  thumbnail: string;
  category: string;
  tags: string[];
  price: number;
  addedAt: string;
}

interface WishlistState {
  items: WishlistItem[];
  // Adds the product, or removes it if it is already there.
  toggle: (item: Omit<WishlistItem, "addedAt">) => void;
  remove: (productId: number) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      toggle: (item) => {
        const exists = get().items.some((i) => i.productId === item.productId);
        set({
          items: exists
            ? get().items.filter((i) => i.productId !== item.productId)
            : [
                { ...item, addedAt: new Date().toISOString() },
                ...get().items,
              ],
        });
      },

      remove: (productId) =>
        set({ items: get().items.filter((i) => i.productId !== productId) }),
    }),
    { name: "shopsphere-wishlist" }
  )
);
