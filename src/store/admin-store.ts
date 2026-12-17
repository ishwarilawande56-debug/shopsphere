import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface AdminRow {
  id: number;
  title: string;
  category: string;
  price: number;
  stock: number;
}

// simulated product changes, kept only in this browser
interface AdminState {
  changes: Record<number, AdminRow | null>; // null means deleted
  save: (row: AdminRow) => void;
  remove: (id: number) => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      changes: {},
      save: (row) => set((s) => ({ changes: { ...s.changes, [row.id]: row } })),
      remove: (id) => set((s) => ({ changes: { ...s.changes, [id]: null } })),
    }),
    { name: "shopsphere-admin" }
  )
);
