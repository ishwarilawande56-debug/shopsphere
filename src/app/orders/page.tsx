import { RequireAuth } from "@/features/auth/require-auth";
import { OrderList } from "@/features/orders/order-list";

export default function OrdersPage() {
  return (
    <RequireAuth>
      <OrderList />
    </RequireAuth>
  );
}
