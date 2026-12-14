import type { Order } from "@/types/order";
import type { Review } from "@/types/product";
import type { DisplayReview, LocalReview, ReviewSort } from "@/types/review";

export const REVIEW_MIN_LENGTH = 10;
export const REVIEW_MAX_LENGTH = 500;

export interface ReviewErrors {
  rating?: string;
  comment?: string;
}

export function validateReview(values: {
  rating: number;
  comment: string;
}): ReviewErrors {
  const errors: ReviewErrors = {};
  const length = values.comment.trim().length;

  if (values.rating < 1 || values.rating > 5) {
    errors.rating = "Choose a rating from 1 to 5 stars.";
  }
  if (length < REVIEW_MIN_LENGTH) {
    errors.comment = `Write at least ${REVIEW_MIN_LENGTH} characters.`;
  } else if (length > REVIEW_MAX_LENGTH) {
    errors.comment = `Keep your review under ${REVIEW_MAX_LENGTH} characters.`;
  }

  return errors;
}

// "Verified purchase" comes from the customer's local order history, because
// fulfilment is handled by this app's own data layer (see PRD section 5.10).
export function hasPurchased(
  orders: Order[],
  userId: string,
  productId: number
): boolean {
  return orders.some(
    (order) =>
      order.userId === userId &&
      order.items.some((item) => item.productId === productId)
  );
}

export type VoteCounts = Record<string, { up: number; down: number }>;

export function buildDisplayReviews(
  productId: number,
  catalogue: Review[],
  local: LocalReview[],
  counts: VoteCounts
): DisplayReview[] {
  const fromCatalogue: DisplayReview[] = catalogue.map((review, index) => {
    const key = `c:${productId}:${index}`;
    return {
      key,
      source: "catalogue",
      reviewerName: review.reviewerName,
      rating: review.rating,
      comment: review.comment,
      date: review.date,
      verified: false,
      helpful: counts[key]?.up ?? 0,
      notHelpful: counts[key]?.down ?? 0,
    };
  });

  const fromCustomers: DisplayReview[] = local
    .filter((review) => review.productId === productId)
    .map((review) => {
      const key = `l:${review.id}`;
      return {
        key,
        source: "customer",
        localId: review.id,
        ownerId: review.userId,
        reviewerName: review.reviewerName,
        rating: review.rating,
        comment: review.comment,
        date: review.date,
        verified: review.verified,
        helpful: counts[key]?.up ?? 0,
        notHelpful: counts[key]?.down ?? 0,
      };
    });

  return [...fromCustomers, ...fromCatalogue];
}

export function sortReviews(
  reviews: DisplayReview[],
  sort: ReviewSort
): DisplayReview[] {
  const byDate = (a: DisplayReview, b: DisplayReview) =>
    new Date(b.date).getTime() - new Date(a.date).getTime();

  return [...reviews].sort((a, b) => {
    if (sort === "highest") return b.rating - a.rating || byDate(a, b);
    if (sort === "lowest") return a.rating - b.rating || byDate(a, b);
    if (sort === "helpful") return b.helpful - a.helpful || byDate(a, b);
    return byDate(a, b);
  });
}

export function ratingDistribution(reviews: DisplayReview[]) {
  const total = reviews.length;
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((review) => review.rating === stars).length;
    return {
      stars,
      count,
      percent: total === 0 ? 0 : Math.round((count / total) * 100),
    };
  });
}

export function averageRating(reviews: DisplayReview[]): number {
  if (reviews.length === 0) return 0;
  return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
}
