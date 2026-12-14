import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

interface UserState {
  users: LocalUser[];
  addUser: (user: LocalUser) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      users: [],
      addUser: (user) => set({ users: [...get().users, user] }),
    }),
    { name: "shopsphere-users" }
  )
);
