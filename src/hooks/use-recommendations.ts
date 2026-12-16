import { useQuery } from "@tanstack/react-query";
import { getRecommendations } from "@/lib/recommendations";
import { fetchCatalogue } from "@/services/recommendation-service";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useOrderStore } from "@/store/order-store";

export function useRecommendations(currentId?: number) {
  const userId = useAuthStore((state) => state.session?.user.id);
  const cart = useCartStore((state) => state.items);
  const orders = useOrderStore((state) => state.orders);
  const query = useQuery({
    queryKey: ["catalogue"],
    queryFn: fetchCatalogue,
    staleTime: 10 * 60 * 1000,
  });

  const rails = query.data
    ? getRecommendations(query.data, {
        currentId,
        cartIds: cart.map((item) => item.productId),
        orderedIds: orders
          .filter((order) => order.userId === userId)
          .flatMap((order) => order.items.map((item) => item.productId)),
      })
    : [];

  return { ...query, rails };
}
