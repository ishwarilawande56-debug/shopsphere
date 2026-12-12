import { RequireAuth } from "@/features/auth/require-auth";

export default function OrdersPage() {
  return (
    <RequireAuth>
      <main className="mx-auto max-w-6xl p-4">
        <h1 className="text-2xl font-bold">My orders</h1>
        <p>Your order history will appear here.</p>
      </main>
    </RequireAuth>
  );
}