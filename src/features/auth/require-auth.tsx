"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { useMounted } from "@/hooks/use-mounted";
import type { UserRole } from "@/types/auth";

interface RequireAuthProps {
  children: ReactNode;
  role?: UserRole;
}

export function RequireAuth({ children, role }: RequireAuthProps) {
  const router = useRouter();
  const mounted = useMounted();
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);

  const hasRole = !role || session?.user.role === role;

  useEffect(() => {
    if (!mounted) return;
    if (!session) {
      // remember where the person was, so login can send them back
      // (this also restores a checkout that was interrupted by an expired session)
      const here = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(here)}`);
    } else if (session.expiresAt < Date.now()) {
      clearSession();
    } else if (!hasRole) {
      router.replace("/");
    }
  }, [mounted, session, hasRole, router, clearSession]);

  if (!mounted || !session || !hasRole) return null;

  return <>{children}</>;
}
