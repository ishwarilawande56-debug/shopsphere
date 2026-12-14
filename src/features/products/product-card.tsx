import Link from "next/link";
import type { Product } from "@/types/product";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { WishlistButton } from "@/features/wishlist/wishlist-button";

export function ProductCard({ product }: { product: Product }) {
  const finalPrice = product.price * (1 - product.discountPercentage / 100);

  return (
    <div className="relative">
      <Link
        href={`/products/${product.id}`}
        className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Card className="overflow-hidden transition-shadow hover:shadow-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            className="aspect-square w-full bg-gray-100 object-cover"
          />
          <CardContent className="flex flex-col gap-1 p-3">
            <h3 className="line-clamp-1 font-medium">{product.title}</h3>
            <p className="text-sm text-gray-500">{product.category}</p>
            <div className="flex items-center gap-2">
              <span className="font-semibold">${finalPrice.toFixed(2)}</span>
              <span className="text-sm text-gray-400 line-through">
                ${product.price.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>★ {product.rating.toFixed(1)}</span>
              {product.stock === 0 && (
                <Badge variant="destructive">Out of stock</Badge>
              )}
              {product.stock > 0 && product.stock <= 5 && (
                <Badge variant="secondary">Only {product.stock} left</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      </Link>
      <div className="absolute right-2 top-2">
        <WishlistButton product={product} />
      </div>
    </div>
  );
}
