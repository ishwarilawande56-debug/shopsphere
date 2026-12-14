import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nextStatus } from "@/lib/order-tracking";
import type { Order } from "@/types/order";

interface OrderState {
  orders: Order[];
  lastOrderId: string | null;
  addOrder: (order: Order) => void;
  // Moves an order one step along its tracking timeline (demo / admin action).
  advanceStatus: (orderId: string) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],
      lastOrderId: null,

      addOrder: (order) =>
        set({ orders: [order, ...get().orders], lastOrderId: order.id }),

      advanceStatus: (orderId) =>
        set({
          orders: get().orders.map((order) => {
            if (order.id !== orderId) return order;
            const next = nextStatus(order.status);
            if (!next) return order;
            return {
              ...order,
              status: next,
              statusTimes: {
                ...order.statusTimes,
                [next]: new Date().toISOString(),
              },
            };
          }),
        }),
    }),
    { name: "shopsphere-orders" }
  )
);
