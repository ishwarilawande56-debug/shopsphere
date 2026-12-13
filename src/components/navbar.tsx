"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";

const subscribe = () => () => {};

export function Navbar() {
  // false on the server, true in the browser (avoids a hydration mismatch
  // because the session and the cart are read from localStorage)
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const cartCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  return (
    <header className="border-b">
      <nav className="mx-auto flex max-w-6xl items-center justify-between p-4">
        <Link href="/" className="text-lg font-bold">
          ShopSphere AI
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/cart" className="text-sm font-medium">
            Cart
            <span aria-live="polite">
              {mounted && cartCount > 0 && (
                <>
                  <span className="ml-1 rounded-full bg-black px-2 py-0.5 text-xs text-white">
                    {cartCount}
                  </span>
                  <span className="sr-only"> items in cart</span>
                </>
              )}
            </span>
          </Link>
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