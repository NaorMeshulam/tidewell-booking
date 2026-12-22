"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { listBookings, serviceById, setStatus, type Booking } from "@/lib/data";
import { useUser } from "@/components/useUser";
import { statusStyle } from "@/lib/ui";


export default function MyBookings() {
  const user = useUser();
  const [rows, setRows] = useState<Booking[]>([]);

  const load = () => user && listBookings({ email: user.email }).then(setRows);
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (user === null)
    return (
      <main className="mx-auto max-w-md px-5 py-24 text-center">
        <p className="text-ink/60">Sign in to see your bookings.</p>
        <Link href="/login" className="mt-6 inline-block rounded-full bg-teal px-6 py-3 font-semibold text-white">Sign in</Link>
      </main>
    );

  const now = new Date().toISOString();
  const upcoming = rows.filter((r) => r.starts_at >= now);
  const past = rows.filter((r) => r.starts_at < now).reverse();

  const Card = ({ b }: { b: Booking }) => {
    const s = serviceById(b.service_id);
    const d = new Date(b.starts_at);
    return (
      <div className="pop flex items-center gap-5 rounded-2xl bg-white p-5">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-white" style={{ background: s.color }}>
          <div className="text-center leading-tight">
            <p className="text-xs opacity-80">{d.toLocaleDateString("en-GB", { month: "short" })}</p>
            <p className="font-display text-xl font-bold">{d.getDate()}</p>
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display font-semibold">{s.name}</p>
          <p className="text-sm text-ink/55">
            {d.toLocaleDateString("en-GB", { weekday: "long" })} at {d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} · {s.minutes} min · ${s.price}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle[b.status]}`}>{b.status}</span>
        {b.starts_at >= now && b.status !== "cancelled" && (
          <button
            onClick={async () => {
              await setStatus(b.id, "cancelled");
              load();
            }}
            className="hidden rounded-full border border-ink/10 px-4 py-2 text-sm hover:bg-sand sm:block"
          >
            Cancel
          </button>
        )}
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-4xl font-bold">My bookings</h1>
      <p className="mt-2 text-ink/55">Hi {user?.name}, here is what is coming up.</p>
      <h2 className="mb-3 mt-10 text-sm font-semibold text-ink/50">Upcoming</h2>
      <div className="space-y-3">
        {upcoming.length ? upcoming.map((b) => <Card key={b.id} b={b} />) : <p className="text-ink/50">No upcoming sessions.</p>}
      </div>
      <h2 className="mb-3 mt-10 text-sm font-semibold text-ink/50">Past</h2>
      <div className="space-y-3 opacity-80">{past.map((b) => <Card key={b.id} b={b} />)}</div>
    </main>
  );
}
