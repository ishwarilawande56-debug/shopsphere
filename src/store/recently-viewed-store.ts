import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ViewedProduct {
  productId: number;
  title: string;
  thumbnail: string;
  category: string;
  tags: string[];
  price: number;
  viewedAt: string;
}

const MAX_ITEMS = 20;

interface RecentlyViewedState {
  items: ViewedProduct[];
  record: (item: Omit<ViewedProduct, "viewedAt">) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      items: [],

      record: (item) =>
        set({
          items: [
            { ...item, viewedAt: new Date().toISOString() },
            ...get().items.filter((i) => i.productId !== item.productId),
          ].slice(0, MAX_ITEMS),
        }),

      clear: () => set({ items: [] }),
    }),
    { name: "shopsphere-recently-viewed" }
  )
);
