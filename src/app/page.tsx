"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { SERVICES, SLOTS, createBooking, slotISO, takenSlots, type Service } from "@/lib/data";
import { useUser } from "@/components/useUser";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function BookPage() {
  const user = useUser();
  const days = useMemo(() => {
    const out: Date[] = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    for (let i = 0; out.length < 10; i++) {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      if (x.getDay() !== 6) out.push(x); // closed Saturdays
    }
    return out;
  }, []);

  const [service, setService] = useState<Service>(SERVICES[0]);
  const [day, setDay] = useState(1);
  const [slot, setSlot] = useState<string | null>(null);
  const [taken, setTaken] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!days[day]) return;
    takenSlots(days[day]).then(setTaken);
    setSlot(null);
  }, [day, days, done]);

  async function confirm() {
    if (!user || !slot) return;
    setBusy(true);
    await createBooking({
      user_email: user.email,
      customer_name: user.name,
      service_id: service.id,
      starts_at: slotISO(days[day], slot),
    });
    setBusy(false);
    setDone(true);
  }

  const date = days[day];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-10">
      <section className="relative overflow-hidden rounded-[2rem] bg-teal px-8 py-12 text-white sm:px-12">
        <svg className="pointer-events-none absolute -right-10 bottom-0 h-full opacity-30" viewBox="0 0 400 200" preserveAspectRatio="none">
          <path d="M0 120c60-50 120-50 180 0s120 50 220 0v80H0z" fill="#2f7d6d" />
          <path d="M0 150c60-40 120-40 180 0s120 40 220 0v50H0z" fill="#f2a65a" opacity=".5" />
        </svg>
        <p className="relative text-sm font-medium text-apricot">Tidewell day spa</p>
        <h1 className="relative mt-3 max-w-xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Book your next session in under a minute.
        </h1>
        <p className="relative mt-4 max-w-md text-white/75">Pick a treatment, choose a time that suits you, and we will save your spot.</p>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="mb-4 font-display text-xl font-semibold">1. Choose a treatment</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {SERVICES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setService(s)}
                  className={`rounded-2xl border-2 bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                    service.id === s.id ? "border-teal shadow-md" : "border-transparent"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="h-3 w-3 rounded-full" style={{ background: s.color }} />
                    <span className="text-sm text-ink/50">{s.minutes} min</span>
                  </div>
                  <p className="mt-4 font-display font-semibold">{s.name}</p>
                  <p className="mt-1 text-sm text-ink/60">{s.blurb}</p>
                  <p className="mt-3 font-semibold text-teal">${s.price}</p>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display text-xl font-semibold">2. Pick a day</h2>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d, i) => (
                <button
                  key={d.toISOString()}
                  onClick={() => setDay(i)}
                  className={`flex min-w-16 flex-col items-center rounded-2xl px-3 py-3 transition ${
                    day === i ? "bg-ink text-white" : "bg-white hover:bg-white/60"
                  }`}
                >
                  <span className="text-xs opacity-60">{WEEKDAYS[d.getDay()]}</span>
                  <span className="font-display text-xl font-semibold">{d.getDate()}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display text-xl font-semibold">3. Choose a time</h2>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {SLOTS.map((t) => {
                const isTaken = taken.includes(t);
                return (
                  <button
                    key={t}
                    disabled={isTaken}
                    onClick={() => setSlot(t)}
                    className={`rounded-xl py-3 text-sm font-semibold transition ${
                      isTaken
                        ? "cursor-not-allowed bg-ink/5 text-ink/30 line-through"
                        : slot === t
                        ? "bg-apricot text-ink"
                        : "bg-white hover:bg-apricot/30"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="pop rounded-[1.75rem] bg-white p-7 shadow-xl shadow-teal/5">
            {done ? (
              <div className="text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-teal text-3xl text-white">✓</div>
                <h3 className="mt-5 font-display text-2xl font-semibold">You are booked</h3>
                <p className="mt-2 text-ink/60">
                  {service.name}, {WEEKDAYS[date.getDay()]} {date.getDate()}/{date.getMonth() + 1} at {slot}. The studio will confirm shortly.
                </p>
                <div className="mt-6 flex gap-2">
                  <Link href="/bookings" className="flex-1 rounded-full bg-ink py-3 font-semibold text-white">My bookings</Link>
                  <button onClick={() => setDone(false)} className="flex-1 rounded-full bg-sand py-3 font-semibold">Book another</button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-ink/50">Your booking</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">{service.name}</h3>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-ink/60">Date</dt><dd className="font-medium">{date && `${WEEKDAYS[date.getDay()]}, ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink/60">Time</dt><dd className="font-medium">{slot ?? "Choose a time"}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink/60">Length</dt><dd className="font-medium">{service.minutes} minutes</dd></div>
                  <div className="flex justify-between border-t border-ink/10 pt-3 text-base"><dt className="font-semibold">Total</dt><dd className="font-display font-bold text-teal">${service.price}</dd></div>
                </dl>
                {user ? (
                  <button
                    disabled={!slot || busy}
                    onClick={confirm}
                    className="mt-7 w-full rounded-full bg-teal py-3.5 font-semibold text-white transition hover:bg-teal-light disabled:opacity-40"
                  >
                    {busy ? "Booking..." : "Confirm booking"}
                  </button>
                ) : (
                  <Link href="/login" className="mt-7 block w-full rounded-full bg-teal py-3.5 text-center font-semibold text-white">
                    Sign in to book
                  </Link>
                )}
                <p className="mt-3 text-center text-xs text-ink/45">Free cancellation up to 24 hours before.</p>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
