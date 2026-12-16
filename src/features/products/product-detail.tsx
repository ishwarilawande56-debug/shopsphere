"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useProduct } from "@/hooks/use-products";
import { useRecentlyViewedStore } from "@/store/recently-viewed-store";
import { unitPriceOf } from "@/lib/cart-pricing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddToCart } from "@/features/cart/add-to-cart";
import { ReviewsSection } from "@/features/reviews/reviews-section";
import { WishlistButton } from "@/features/wishlist/wishlist-button";
import { RecommendationRails } from "@/features/recommendations/recommendation-rails";

export function ProductDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: product, isPending, isError, error, refetch } = useProduct(id);
  const [selectedImage, setSelectedImage] = useState(0);
  const recordView = useRecentlyViewedStore((state) => state.record);

  // remember this product for "Recently viewed" and for recommendations
  useEffect(() => {
    if (!product) return;
    recordView({
      productId: product.id,
      title: product.title,
      thumbnail: product.thumbnail,
      category: product.category,
      tags: product.tags,
      price: unitPriceOf(product.price, product.discountPercentage),
    });
  }, [product, recordView]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-6xl p-4" aria-busy="true">
        <span className="sr-only">Loading product…</span>
        <div className="grid animate-pulse gap-8 md:grid-cols-2">
          <div className="aspect-square rounded-xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-4 w-1/4 rounded bg-gray-100" />
            <div className="h-8 w-3/4 rounded bg-gray-100" />
            <div className="h-6 w-1/3 rounded bg-gray-100" />
            <div className="h-24 rounded bg-gray-100" />
          </div>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="mx-auto max-w-6xl p-4 py-16 text-center" role="alert">
        <p className="mb-4 text-lg text-red-600">{error.message}</p>
        <div className="flex items-center justify-center gap-3">
          <Button onClick={() => refetch()}>Try again</Button>
          <Link href="/" className="text-sm underline">
            Back to products
          </Link>
        </div>
      </main>
    );
  }

  const finalPrice = product.price * (1 - product.discountPercentage / 100);
  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const mainImage = images[selectedImage] ?? images[0];
  const reviews = product.reviews ?? [];
  const stockLabel =
    product.availabilityStatus ??
    (product.stock > 0 ? "In stock" : "Out of stock");

  return (
    <main className="mx-auto max-w-6xl p-4">
      <Link href="/" className="text-sm text-gray-600 hover:underline">
        ← Back to products
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainImage}
            alt={product.title}
            className="aspect-square w-full rounded-xl bg-gray-100 object-contain"
          />
          {images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-pressed={index === selectedImage}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                    index === selectedImage
                      ? "border-black"
                      : "border-transparent"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className="h-full w-full bg-gray-100 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-sm uppercase tracking-wide text-gray-500">
            {product.brand ?? product.category}
          </p>
          <h1 className="text-2xl font-bold">{product.title}</h1>
          <p className="text-sm">
            ★ {product.rating.toFixed(1)}
            <span className="text-gray-500"> ({reviews.length} reviews)</span>
          </p>

          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold">${finalPrice.toFixed(2)}</span>
            <span className="text-gray-400 line-through">
              ${product.price.toFixed(2)}
            </span>
            <Badge variant="secondary">
              {Math.round(product.discountPercentage)}% off
            </Badge>
          </div>

          <div>
            <Badge variant={product.stock === 0 ? "destructive" : "secondary"}>
              {stockLabel}
            </Badge>
            {product.stock > 0 && (
              <span className="ml-2 text-sm text-gray-500">
                {product.stock} available
              </span>
            )}
          </div>

          <p className="text-gray-700">{product.description}</p>

          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          <AddToCart product={product} />

          <div>
            <WishlistButton product={product} showLabel />
          </div>

          <dl className="mt-2 space-y-1 text-sm text-gray-600">
            {product.shippingInformation && (
              <div>
                <dt className="inline font-medium">Shipping: </dt>
                <dd className="inline">{product.shippingInformation}</dd>
              </div>
            )}
            {product.warrantyInformation && (
              <div>
                <dt className="inline font-medium">Warranty: </dt>
                <dd className="inline">{product.warrantyInformation}</dd>
              </div>
            )}
            {product.returnPolicy && (
              <div>
                <dt className="inline font-medium">Returns: </dt>
                <dd className="inline">{product.returnPolicy}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <ReviewsSection productId={product.id} catalogueReviews={reviews} />
            <RecommendationRails currentId={product.id} />
    </main>
  );
}
