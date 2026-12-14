import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocalReview } from "@/types/review";

export type VoteKind = "up" | "down";

interface ReviewState {
  reviews: LocalReview[];
  // the vote this browser cast on each review, and the running totals
  votes: Record<string, VoteKind>;
  counts: Record<string, { up: number; down: number }>;
  addReview: (review: LocalReview) => void;
  deleteReview: (id: string) => void;
  vote: (key: string, kind: VoteKind) => void;
}

export const useReviewStore = create<ReviewState>()(
  persist(
    (set, get) => ({
      reviews: [],
      votes: {},
      counts: {},

      addReview: (review) => set({ reviews: [review, ...get().reviews] }),

      deleteReview: (id) =>
        set({ reviews: get().reviews.filter((r) => r.id !== id) }),

      vote: (key, kind) => {
        const votes = { ...get().votes };
        const counts = { ...get().counts };
        const current = counts[key] ?? { up: 0, down: 0 };
        const previous = votes[key];
        const next = { ...current };

        if (previous) next[previous] = Math.max(0, next[previous] - 1);

        if (previous === kind) {
          // voting the same way again takes the vote back
          delete votes[key];
        } else {
          votes[key] = kind;
          next[kind] += 1;
        }

        counts[key] = next;
        set({ votes, counts });
      },
    }),
    { name: "shopsphere-reviews" }
  )
);
