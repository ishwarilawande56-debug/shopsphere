"use client";

import { useState } from "react";
import Link from "next/link";
import { describe, parseIntent, search, type Intent } from "@/lib/assistant";
import { fetchCatalogue } from "@/services/recommendation-service";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/product";

interface Message { from: "user" | "bot"; text: string; products?: Product[] }

const STARTERS = ["Headphones under ₹5,000", "Smartphones with good ratings", "Perfume under $50"];

export function ShoppingAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [intent, setIntent] = useState<Intent>({});
  const [shown, setShown] = useState<Product[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Hi! I am a rule-based shopping assistant (not a real AI model). Prices are in USD; ₹ is converted." },
  ]);
  const add = (m: Message) => setMessages((all) => [...all, m]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    add({ from: "user", text });
    setInput("");
    const next = parseIntent(text, intent, shown);
    if (!next) {
      add({ from: "bot", text: "I did not get that. Which product do you want, and what budget? Try a suggestion below." });
      return;
    }
    setBusy(true);
    try {
      const products = search(await fetchCatalogue(), next);
      setIntent(next);
      if (products.length) setShown(products);
      add({
        from: "bot",
        text: products.length ? `Showing: ${describe(next)}` : `Nothing found for: ${describe(next)}. Try a higher budget.`,
        products,
      });
    } catch {
      add({ from: "bot", text: "Could not load products. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  if (!open)
    return (
      <Button className="fixed bottom-5 right-5 z-40" onClick={() => setOpen(true)}>Ask assistant</Button>
    );

  return (
    <section aria-label="Shopping assistant" className="fixed inset-0 z-40 flex flex-col border bg-white sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[70vh] sm:w-96 sm:rounded-xl sm:shadow-xl">
      <header className="flex items-center justify-between border-b p-3">
        <h2 className="font-semibold">Shopping assistant</h2>
        <button type="button" className="text-sm underline" onClick={() => setOpen(false)}>Close</button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={m.from === "user" ? "ml-10 rounded-lg bg-black p-2 text-white" : "mr-6 rounded-lg bg-gray-100 p-2"}>
            <p>{m.text}</p>
            {m.products?.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                onClick={() => setOpen(false)}
                className="mt-2 block rounded border bg-white p-2"
              >
                {p.title} · ${p.price.toFixed(2)} · ★ {p.rating.toFixed(1)}
              </Link>
            ))}
          </div>
        ))}
        {busy && <p>Finding products…</p>}
      </div>
      <div className="flex flex-wrap gap-1 px-3">
        {STARTERS.map((s) => (
          <button key={s} type="button" className="rounded-full border px-2 py-1 text-xs" onClick={() => send(s)}>{s}</button>
        ))}
      </div>
      <form className="flex gap-2 p-3" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
        <input aria-label="Message" value={input} onChange={(e) => setInput(e.target.value)} className="min-w-0 flex-1 rounded-md border px-3 text-sm" />
        <Button type="submit" disabled={busy}>Send</Button>
      </form>
    </section>
  );
}