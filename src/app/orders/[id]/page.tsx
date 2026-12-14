import { RequireAuth } from "@/features/auth/require-auth";
import { OrderDetail } from "@/features/orders/order-detail";

export default function OrderDetailPage() {
  return (
    <RequireAuth>
      <OrderDetail />
    </RequireAuth>
  );
}
