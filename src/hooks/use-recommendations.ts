import { useQuery } from "@tanstack/react-query";
import { fetchCatalogue, provider } from "@/services/recommendation-service";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useOrderStore } from "@/store/order-store";
import { useRecentlyViewedStore } from "@/store/recently-viewed-store";
import { useWishlistStore } from "@/store/wishlist-store";

export function useRecommendations(currentId?: number) {
  const userId = useAuthStore((s) => s.session?.user.id);
  const cart = useCartStore((s) => s.items);
  const orders = useOrderStore((s) => s.orders);
  const viewed = useRecentlyViewedStore((s) => s.items);
  const wishlist = useWishlistStore((s) => s.items);
  const query = useQuery({ queryKey: ["catalogue"], queryFn: fetchCatalogue, staleTime: 600000 });

  const rails = query.data
    ? provider.recommend(query.data, {
        currentId,
        viewedIds: viewed.map((i) => i.productId),
        wishlistIds: wishlist.map((i) => i.productId),
        cartIds: cart.map((i) => i.productId),
        orders: orders.filter((o) => o.userId === userId).map((o) => o.items.map((i) => i.productId)),
      })
    : [];
  return { ...query, rails };
}
