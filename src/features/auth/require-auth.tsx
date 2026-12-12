"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import type { UserRole } from "@/types/auth";

const subscribe = () => () => {};

interface RequireAuthProps {
  children: ReactNode;
  role?: UserRole;
}

export function RequireAuth({ children, role }: RequireAuthProps) {
  const router = useRouter();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);

  const hasRole = !role || session?.user.role === role;

  useEffect(() => {
    if (!mounted) return;
    if (!session) {
      router.replace("/login");
    } else if (session.expiresAt < Date.now()) {
      clearSession();
    } else if (!hasRole) {
      router.replace("/");
    }
  }, [mounted, session, hasRole, router, clearSession]);

  if (!mounted || !session || !hasRole) return null;

  return <>{children}</>;
}