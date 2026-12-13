import { RequireAuth } from "@/features/auth/require-auth";
import { CheckoutFlow } from "@/features/checkout/checkout-flow";

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutFlow />
    </RequireAuth>
  );
}