"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, usingSupabase } from "@/lib/data";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@tidewell.app");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const user = await signIn(email, password);
      window.dispatchEvent(new Event("tidewell-auth"));
      router.push(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-64px)] max-w-5xl items-center gap-10 px-5 py-12 md:grid-cols-2">
      <div className="hidden md:block">
        <h1 className="font-display text-5xl font-bold leading-tight text-teal">Welcome back.</h1>
        <p className="mt-4 max-w-sm text-ink/60">Sign in to book treatments, see your upcoming sessions and manage cancellations.</p>
        <div className="mt-10 grid grid-cols-3 gap-3">
          {["#2f7d6d", "#f2a65a", "#5b6fd6"].map((c, i) => (
            <div key={c} className="aspect-square rounded-3xl" style={{ background: c, opacity: 1 - i * 0.15 }} />
          ))}
        </div>
      </div>
      <form onSubmit={submit} className="pop rounded-[2rem] bg-white p-8 shadow-xl shadow-teal/5 sm:p-10">
        <h2 className="font-display text-2xl font-semibold">Sign in</h2>
        <p className="mt-1 text-sm text-ink/50">
          {usingSupabase ? "Sign in with your Tidewell account." : "Demo mode: any email works. Use admin@tidewell.app for the dashboard."}
        </p>
        <label className="mt-7 block text-sm font-medium">Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="mt-2 w-full rounded-xl border border-ink/10 bg-sand/50 px-4 py-3 outline-none focus:border-teal" />
        <label className="mt-5 block text-sm font-medium">Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="mt-2 w-full rounded-xl border border-ink/10 bg-sand/50 px-4 py-3 outline-none focus:border-teal" />
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button className="mt-7 w-full rounded-full bg-teal py-3.5 font-semibold text-white transition hover:bg-teal-light">Sign in</button>
        <div className="mt-4 flex gap-2 text-sm">
          <button type="button" onClick={() => setEmail("demo@tidewell.app")} className="flex-1 rounded-full bg-sand py-2">Client demo</button>
          <button type="button" onClick={() => setEmail("admin@tidewell.app")} className="flex-1 rounded-full bg-sand py-2">Admin demo</button>
        </div>
      </form>
    </main>
  );
}
