"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export function Navbar() {
  // false on the server, true in the browser (avoids a hydration mismatch
  // because the session is read from localStorage)
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);

  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link href="/" className="text-lg font-bold">
          ShopSphere AI
        </Link>
        <div className="flex items-center gap-3">
          {mounted && session && (
            <>
              <span className="text-sm">Hi, {session.user.name}</span>
              <Button variant="outline" onClick={clearSession}>
                Log out
              </Button>
            </>
          )}
          {mounted && !session && (
            <Link
              href="/login"
              className="rounded-md bg-black px-3 py-2 text-sm text-white"
            >
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}