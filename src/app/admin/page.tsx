import { RequireAuth } from "@/features/auth/require-auth";
import { AdminDashboard } from "@/features/admin/admin-dashboard";

export default function AdminPage() {
  return (
    <RequireAuth role="admin">
      <AdminDashboard />
    </RequireAuth>
  );
}
