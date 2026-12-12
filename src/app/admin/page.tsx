import { RequireAuth } from "@/features/auth/require-auth";

export default function AdminPage() {
  return (
    <RequireAuth role="admin">
      <main className="mx-auto max-w-6xl p-4">
        <h1 className="text-2xl font-bold">Admin dashboard</h1>
        <p>Catalogue, orders and analytics will appear here.</p>
      </main>
    </RequireAuth>
  );
}