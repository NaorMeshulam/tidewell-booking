"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SERVICES, listBookings, serviceById, setStatus, type Booking } from "@/lib/data";
import { useUser } from "@/components/useUser";
import { statusStyle } from "@/lib/ui";

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function Admin() {
  const user = useUser();
  const [rows, setRows] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<"all" | Booking["status"]>("all");
  const [q, setQ] = useState("");

  const load = () => listBookings().then(setRows);
  useEffect(() => {
    load();
  }, []);

  const today = new Date();
  const stats = useMemo(() => {
    const active = rows.filter((r) => r.status !== "cancelled");
    const todays = active.filter((r) => sameDay(new Date(r.starts_at), today));
    const weekAgo = new Date(today.getTime() - 7 * 86400000).toISOString();
    const week = active.filter((r) => r.starts_at >= weekAgo && r.starts_at <= today.toISOString());
    const revenue = week.reduce((s, r) => s + serviceById(r.service_id).price, 0);
    const pending = rows.filter((r) => r.status === "pending").length;
    const clients = new Set(rows.map((r) => r.user_email)).size;
    return { todays, revenue, pending, clients };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);

  const chart = useMemo(() => {
    const out: { label: string; count: number }[] = [];
    for (let i = -6; i <= 6; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      out.push({
        label: d.toLocaleDateString("en-GB", { weekday: "narrow" }) + d.getDate(),
        count: rows.filter((r) => r.status !== "cancelled" && sameDay(new Date(r.starts_at), d)).length,
      });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows]);
  const max = Math.max(1, ...chart.map((c) => c.count));

  const bySvc = SERVICES.map((s) => ({ s, n: rows.filter((r) => r.service_id === s.id && r.status !== "cancelled").length }));
  const totalSvc = Math.max(1, bySvc.reduce((a, b) => a + b.n, 0));

  const table = rows
    .filter((r) => filter === "all" || r.status === filter)
    .filter((r) => r.customer_name.toLowerCase().includes(q.toLowerCase()))
    .filter((r) => r.starts_at >= new Date(today.getTime() - 86400000).toISOString())
    .slice(0, 12);

  if (user === undefined) return null;
  if (user?.role !== "admin")
    return (
      <main className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-ink/60">The dashboard is for studio staff.</p>
        <Link href="/login" className="mt-6 inline-block rounded-full bg-teal px-6 py-3 font-semibold text-white">Sign in as admin</Link>
      </main>
    );

  const cards = [
    { label: "Sessions today", value: stats.todays.length, tone: "bg-teal text-white" },
    { label: "Revenue, last 7 days", value: `$${stats.revenue.toLocaleString()}`, tone: "bg-white" },
    { label: "Waiting for approval", value: stats.pending, tone: "bg-apricot" },
    { label: "Clients", value: stats.clients, tone: "bg-white" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink/50">{today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="font-display text-4xl font-bold">Studio dashboard</h1>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c, i) => (
          <div key={c.label} className={`pop rounded-3xl p-6 ${c.tone}`} style={{ animationDelay: `${i * 60}ms` }}>
            <p className="text-sm opacity-70">{c.label}</p>
            <p className="mt-3 font-display text-4xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-3xl bg-white p-6">
          <h2 className="font-display text-lg font-semibold">Bookings per day</h2>
          <div className="mt-6 flex h-48 items-end gap-2">
            {chart.map((c, i) => (
              <div key={c.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-ink/60">{c.count}</span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-xl transition-all duration-700 ${i === 6 ? "bg-apricot" : i > 6 ? "bg-teal/30" : "bg-teal"}`}
                    style={{ height: `${(c.count / max) * 100}%` }}
                  />
                </div>
                <span className={`text-xs ${i === 6 ? "font-bold" : "text-ink/45"}`}>{c.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6">
          <h2 className="font-display text-lg font-semibold">Today&apos;s schedule</h2>
          <ul className="mt-4 space-y-3">
            {stats.todays.length === 0 && <li className="text-sm text-ink/50">No sessions today.</li>}
            {stats.todays.map((b) => {
              const s = serviceById(b.service_id);
              return (
                <li key={b.id} className="flex items-center gap-3">
                  <span className="w-12 text-sm font-semibold">{new Date(b.starts_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</span>
                  <span className="h-9 w-1 rounded-full" style={{ background: s.color }} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.customer_name}</p>
                    <p className="truncate text-xs text-ink/50">{s.name}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <h3 className="mt-7 text-sm font-semibold text-ink/50">Popular treatments</h3>
          <div className="mt-3 space-y-2">
            {bySvc.map(({ s, n }) => (
              <div key={s.id}>
                <div className="flex justify-between text-xs"><span>{s.name}</span><span className="text-ink/50">{n}</span></div>
                <div className="mt-1 h-2 rounded-full bg-sand"><div className="h-2 rounded-full" style={{ width: `${(n / totalSvc) * 100}%`, background: s.color }} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-3xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold">Upcoming bookings</h2>
          <div className="flex flex-wrap gap-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search client" className="rounded-full border border-ink/10 bg-sand/50 px-4 py-2 text-sm outline-none focus:border-teal" />
            {(["all", "pending", "confirmed", "cancelled"] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-sm capitalize ${filter === f ? "bg-ink text-white" : "bg-sand"}`}>{f}</button>
            ))}
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-ink/45">
              <tr><th className="pb-3 font-medium">Client</th><th className="pb-3 font-medium">Treatment</th><th className="pb-3 font-medium">When</th><th className="pb-3 font-medium">Status</th><th className="pb-3" /></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {table.map((b) => {
                const s = serviceById(b.service_id);
                const d = new Date(b.starts_at);
                return (
                  <tr key={b.id}>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-sand text-xs font-semibold">{b.customer_name.split(" ").map((x) => x[0]).join("")}</span>
                        <div><p className="font-medium">{b.customer_name}</p><p className="text-xs text-ink/45">{b.user_email}</p></div>
                      </div>
                    </td>
                    <td className="py-3">{s.name}</td>
                    <td className="py-3">{d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, {d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="py-3"><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[b.status]}`}>{b.status}</span></td>
                    <td className="py-3 text-right">
                      {b.status === "pending" && (
                        <div className="inline-flex gap-2">
                          <button onClick={async () => { await setStatus(b.id, "confirmed"); load(); }} className="rounded-full bg-teal px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                          <button onClick={async () => { await setStatus(b.id, "cancelled"); load(); }} className="rounded-full bg-sand px-3 py-1.5 text-xs font-semibold">Decline</button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
