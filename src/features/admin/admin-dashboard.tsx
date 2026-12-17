"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useMounted } from "@/hooks/use-mounted";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { fetchCatalogue } from "@/services/recommendation-service";
import { useAdminStore, type AdminRow } from "@/store/admin-store";
import { useOrderStore } from "@/store/order-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { OrderStatus } from "@/types/order";

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
const LOW_STOCK = 10;
const empty = { id: 0, title: "", category: "", price: 0, stock: 0 };

export function AdminDashboard() {
  const mounted = useMounted();
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["catalogue"], queryFn: fetchCatalogue });
  const { changes, save, remove } = useAdminStore();
  const orders = useOrderStore((s) => s.orders);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState<AdminRow | null>(null);

  if (!mounted || isPending) return <p className="p-8 text-center">Loading dashboard…</p>;
  if (isError) return <div className="p-8 text-center"><Button onClick={() => refetch()}>Retry</Button></div>;

  const rows: AdminRow[] = [
    ...Object.values(changes).filter((c): c is AdminRow => !!c && !data.some((p) => p.id === c.id)),
    ...data.flatMap((p) => (p.id in changes ? changes[p.id] ?? [] : [p])),
  ];
  const lowStock = rows.filter((r) => r.stock <= LOW_STOCK);
  const revenue = orders.reduce((t, o) => t + o.totals.total, 0);
  const stats = [
    ["Products", rows.length],
    ["Orders", orders.length],
    ["Customers", new Set(orders.map((o) => o.userId)).size],
    ["Revenue (simulated)", `$${revenue.toFixed(2)}`],
    ["Low stock", lowStock.length],
  ];
  const top = [...data].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const matches = rows.filter((r) => `${r.title} ${r.category}`.toLowerCase().includes(search.toLowerCase()));

  function advance(id: string) {
    useOrderStore.setState((s) => ({
      orders: s.orders.map((o) => {
        const next = STATUSES[STATUSES.indexOf(o.status) + 1];
        return o.id === id && next
          ? { ...o, status: next, statusTimes: { ...o.statusTimes, [next]: new Date().toISOString() } }
          : o;
      }),
    }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!form || !form.title.trim()) return;
    save({ ...form, id: form.id || Date.now() });
    setForm(null);
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 p-4">
      <h1 className="text-2xl font-bold">Admin dashboard <span className="text-sm font-normal text-gray-500">Local analytics</span></h1>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-lg border p-3">
            <dt className="text-sm text-gray-500">{label}</dt>
            <dd className="text-xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 text-sm md:grid-cols-2">
        <section>
          <h2 className="mb-2 font-semibold">Top rated products</h2>
          {top.map((p) => <p key={p.id}>{p.title}: ★ {p.rating}</p>)}
        </section>
        <section>
          <h2 className="mb-2 font-semibold">Low stock alerts</h2>
          {lowStock.slice(0, 5).map((r) => <p key={r.id}>{r.title}: {r.stock} left</p>)}
        </section>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Orders</h2>
        <select aria-label="Filter by status" className="mb-2 rounded border p-1 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_LABELS[s]}</option>)}
        </select>
        {orders.filter((o) => !status || o.status === status).map((o) => (
          <details key={o.id} className="border-b py-2 text-sm">
            <summary>{o.id} · {o.customer.name} · ${o.totals.total.toFixed(2)} · {ORDER_STATUS_LABELS[o.status]}</summary>
            {o.items.map((i) => <p key={i.productId}>{i.title} × {i.quantity}</p>)}
            <Button variant="outline" disabled={o.status === "delivered"} onClick={() => advance(o.id)}>Next status</Button>
          </details>
        ))}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Products (changes are simulated)</h2>
        <div className="mb-2 flex gap-2">
          <Input aria-label="Search products" placeholder="Search name or category" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button onClick={() => setForm(empty)}>Add product</Button>
        </div>
        {form && (
          <form onSubmit={submit} className="mb-3 grid gap-2 rounded-lg border p-3 md:grid-cols-5">
            {(["title", "category", "price", "stock"] as const).map((key) => (
              <label key={key} className="text-sm capitalize">
                {key}
                <Input
                  type={key === "price" || key === "stock" ? "number" : "text"}
                  min={0}
                  step="any"
                  required
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.type === "number" ? Number(e.target.value) : e.target.value })}
                />
              </label>
            ))}
            <Button type="submit" className="self-end">Save</Button>
          </form>
        )}
        {matches.slice(0, 15).map((r) => (
          <div key={r.id} className="flex items-center gap-3 border-b py-1 text-sm">
            <span className="flex-1">{r.title} <span className="text-gray-500">({r.category})</span></span>
            <span>${r.price}</span>
            <span className={r.stock <= LOW_STOCK ? "text-red-600" : ""}>{r.stock} in stock</span>
            <button type="button" className="underline" onClick={() => setForm({ id: r.id, title: r.title, category: r.category, price: r.price, stock: r.stock })}>Edit</button>
            <button type="button" className="text-red-600 underline" onClick={() => remove(r.id)}>Delete</button>
          </div>
        ))}
      </section>
    </main>
  );
}
