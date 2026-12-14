"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useOrderStore } from "@/store/order-store";
import { useReviewStore } from "@/store/review-store";
import { useMounted } from "@/hooks/use-mounted";
import {
  REVIEW_MAX_LENGTH,
  REVIEW_MIN_LENGTH,
  averageRating,
  buildDisplayReviews,
  hasPurchased,
  ratingDistribution,
  sortReviews,
  validateReview,
} from "@/lib/reviews";
import type { ReviewErrors } from "@/lib/reviews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Review } from "@/types/product";
import type { ReviewSort } from "@/types/review";

interface ReviewsSectionProps {
  productId: number;
  catalogueReviews: Review[];
}

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

export function ReviewsSection({
  productId,
  catalogueReviews,
}: ReviewsSectionProps) {
  const mounted = useMounted();
  const session = useAuthStore((state) => state.session);
  const orders = useOrderStore((state) => state.orders);
  const localReviews = useReviewStore((state) => state.reviews);
  const votes = useReviewStore((state) => state.votes);
  const counts = useReviewStore((state) => state.counts);
  const addReview = useReviewStore((state) => state.addReview);
  const deleteReview = useReviewStore((state) => state.deleteReview);
  const vote = useReviewStore((state) => state.vote);

  const [sort, setSort] = useState<ReviewSort>("recent");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [posted, setPosted] = useState(false);

  const all = buildDisplayReviews(
    productId,
    catalogueReviews,
    mounted ? localReviews : [],
    mounted ? counts : {}
  );
  const sorted = sortReviews(all, sort);
  const distribution = ratingDistribution(all);
  const average = averageRating(all);

  const myReview =
    mounted && session
      ? localReviews.find(
          (review) =>
            review.productId === productId && review.userId === session.user.id
        )
      : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;

    const found = validateReview({ rating, comment });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    addReview({
      id: `r-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      productId,
      userId: session.user.id,
      reviewerName: session.user.name,
      rating,
      comment: comment.trim(),
      date: new Date().toISOString(),
      verified: hasPurchased(orders, session.user.id, productId),
    });
    setRating(0);
    setComment("");
    setPosted(true);
  }

  return (
    <section className="mt-12" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="mb-4 text-xl font-semibold">
        Customer reviews
      </h2>

      <div className="mb-6 grid gap-6 md:grid-cols-[220px_1fr]">
        <div>
          <p className="text-3xl font-bold">
            {all.length === 0 ? "–" : average.toFixed(1)}
          </p>
          <p className="text-sm text-gray-500">
            {all.length} {all.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        <ul aria-label="Rating breakdown" className="space-y-1 text-sm">
          {distribution.map((row) => (
            <li key={row.stars} className="flex items-center gap-2">
              <span className="w-12">{row.stars} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded bg-gray-100">
                <span
                  className="block h-full bg-black"
                  style={{ width: `${row.percent}%` }}
                />
              </span>
              <span className="w-8 text-right text-gray-500">{row.count}</span>
            </li>
          ))}
        </ul>
      </div>

      {all.length > 0 && (
        <div className="mb-4 flex items-center gap-2">
          <label htmlFor="review-sort" className="text-sm">
            Sort by
          </label>
          <select
            id="review-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as ReviewSort)}
            className="h-9 rounded-md border border-gray-300 bg-white px-3 text-sm"
          >
            <option value="recent">Most recent</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
            <option value="helpful">Most helpful</option>
          </select>
        </div>
      )}

      {all.length === 0 ? (
        <p className="text-gray-500">No reviews yet. Be the first to write one.</p>
      ) : (
        <ul className="space-y-4">
          {sorted.map((review) => {
            const myVote = mounted ? votes[review.key] : undefined;
            const isMine = mounted && session?.user.id === review.ownerId;
            return (
              <li key={review.key} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium">{review.reviewerName}</span>
                  <Stars rating={review.rating} />
                  {review.verified && (
                    <Badge variant="secondary">Verified purchase</Badge>
                  )}
                </div>
                <p className="mt-1 text-gray-700">{review.comment}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {new Date(review.date).toLocaleDateString()}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
                  <button
                    type="button"
                    aria-pressed={myVote === "up"}
                    onClick={() => vote(review.key, "up")}
                    className={myVote === "up" ? "font-semibold" : "underline"}
                  >
                    Helpful ({review.helpful})
                  </button>
                  <button
                    type="button"
                    aria-pressed={myVote === "down"}
                    onClick={() => vote(review.key, "down")}
                    className={myVote === "down" ? "font-semibold" : "underline"}
                  >
                    Not helpful ({review.notHelpful})
                  </button>
                  {isMine && review.localId && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteReview(review.localId as string);
                        setPosted(false);
                      }}
                      className="text-red-600 hover:underline"
                    >
                      Delete my review
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-8 rounded-lg border p-4">
        <h3 className="mb-3 font-medium">Write a review</h3>

        {!mounted && <p className="text-sm text-gray-500">Loading…</p>}

        {mounted && !session && (
          <p className="text-sm">
            <Link
              href={`/login?next=${encodeURIComponent(`/products/${productId}`)}`}
              className="underline"
            >
              Log in
            </Link>{" "}
            to write a review.
          </p>
        )}

        {mounted && session && myReview && (
          <p role="status" className="text-sm">
            {posted
              ? "Thanks, your review is published."
              : "You have already reviewed this product."}
          </p>
        )}

        {mounted && session && !myReview && (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <fieldset>
              <legend className="mb-1 text-sm font-medium">Your rating</legend>
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} className="flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="rating"
                      value={value}
                      checked={rating === value}
                      onChange={() => setRating(value)}
                    />
                    {value}
                  </label>
                ))}
              </div>
              {errors.rating && (
                <p role="alert" className="mt-1 text-sm text-red-600">
                  {errors.rating}
                </p>
              )}
            </fieldset>

            <div className="flex flex-col gap-1">
              <label htmlFor="review-comment" className="text-sm font-medium">
                Your review
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                aria-invalid={Boolean(errors.comment)}
                aria-describedby="review-comment-help"
                className="rounded-md border border-gray-300 p-2 text-sm"
              />
              <p id="review-comment-help" className="text-xs text-gray-500">
                {comment.trim().length}/{REVIEW_MAX_LENGTH} characters (at least{" "}
                {REVIEW_MIN_LENGTH})
              </p>
              {errors.comment && (
                <p role="alert" className="text-sm text-red-600">
                  {errors.comment}
                </p>
              )}
            </div>

            <Button type="submit">Submit review</Button>
          </form>
        )}
      </div>
    </section>
  );
}
