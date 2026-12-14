"use client";

import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";

function CountBadge({ count, label }: { count: number; label: string }) {
  if (count <= 0) return null;
  return (
    <>
      <span className="ml-1 rounded-full bg-black px-2 py-0.5 text-xs text-white">
        {count}
      </span>
      <span className="sr-only"> {label}</span>
    </>
  );
}

export function Navbar() {
  // false on the server, true in the browser (avoids a hydration mismatch
  // because the session, cart and wishlist are read from localStorage)
  const mounted = useMounted();
  const session = useAuthStore((state) => state.session);
  const clearSession = useAuthStore((state) => state.clearSession);
  const cartCount = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );
  const wishlistCount = useWishlistStore((state) => state.items.length);

  return (
    <header className="border-b">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 p-4"
      >
        <Link href="/" className="text-lg font-bold">
          ShopSphere AI
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link href="/wishlist">
            Wishlist
            <span aria-live="polite">
              {mounted && <CountBadge count={wishlistCount} label="saved items" />}
            </span>
          </Link>
          <Link href="/cart">
            Cart
            <span aria-live="polite">
              {mounted && <CountBadge count={cartCount} label="items in cart" />}
            </span>
          </Link>
          {mounted && session && <Link href="/orders">Orders</Link>}
          {mounted && session?.user.role === "admin" && (
            <Link href="/admin">Admin</Link>
          )}
          {mounted && session && (
            <>
              <span className="font-normal">Hi, {session.user.name}</span>
              <Button variant="outline" onClick={clearSession}>
                Log out
              </Button>
            </>
          )}
          {mounted && !session && (
            <>
              <Link href="/register">Register</Link>
              <Link
                href="/login"
                className="rounded-md bg-black px-3 py-2 text-white"
              >
                Log in
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
