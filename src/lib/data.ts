"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Service = {
  id: string;
  name: string;
  minutes: number;
  price: number;
  color: string;
  blurb: string;
};

export type Booking = {
  id: string;
  user_email: string;
  customer_name: string;
  service_id: string;
  starts_at: string; // ISO
  status: "confirmed" | "pending" | "cancelled";
  created_at: string;
};

export type User = { email: string; name: string; role: "client" | "admin" };

export const SERVICES: Service[] = [
  { id: "deep-tissue", name: "Deep tissue massage", minutes: 60, price: 95, color: "#2f7d6d", blurb: "Slow, firm pressure for tight shoulders and back." },
  { id: "facial", name: "Signature facial", minutes: 45, price: 80, color: "#d98a5f", blurb: "Cleanse, mask and massage with seasonal oils." },
  { id: "sauna", name: "Sauna and cold plunge", minutes: 90, price: 45, color: "#5b6fd6", blurb: "Private sauna suite with a guided contrast routine." },
  { id: "reflex", name: "Reflexology", minutes: 30, price: 50, color: "#b0598f", blurb: "Focused foot and hand pressure-point work." },
];

export const SLOTS = ["09:00", "10:00", "11:00", "12:30", "14:00", "15:00", "16:30", "18:00"];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const usingSupabase = Boolean(supabaseUrl && supabaseKey);
const supabase: SupabaseClient | null = usingSupabase ? createClient(supabaseUrl!, supabaseKey!) : null;

/* ---------- demo store (localStorage, seeded) ---------- */

const KEY = "tidewell-demo-v1";
const USER_KEY = "tidewell-user";

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function slotISO(day: Date, slot: string) {
  const [h, m] = slot.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

function seed(): Booking[] {
  const names = [
    ["Maya Cohen", "maya@example.com"], ["Daniel Levi", "daniel@example.com"], ["Noa Peretz", "noa@example.com"],
    ["Omer Katz", "omer@example.com"], ["Lior Ben-David", "lior@example.com"], ["Yael Mizrahi", "yael@example.com"],
    ["Amit Shapiro", "amit@example.com"], ["Tamar Friedman", "tamar@example.com"], ["Demo Client", "demo@tidewell.app"],
  ];
  const out: Booking[] = [];
  const today = new Date();
  let n = 0;
  for (let offset = -6; offset <= 6; offset++) {
    const day = new Date(today);
    day.setDate(today.getDate() + offset);
    const count = 2 + ((offset + 9) * 7) % 5;
    for (let i = 0; i < count; i++) {
      const [name, email] = names[(n * 5 + i) % names.length];
      const slot = SLOTS[(n + i * 3) % SLOTS.length];
      const service = SERVICES[(n + i) % SERVICES.length];
      const status: Booking["status"] = offset < 0 ? (i % 7 === 3 ? "cancelled" : "confirmed") : i % 4 === 1 ? "pending" : "confirmed";
      out.push({
        id: `b${n}-${i}`,
        user_email: email,
        customer_name: name,
        service_id: service.id,
        starts_at: slotISO(day, slot),
        status,
        created_at: new Date(day.getTime() - 86400000 * 3).toISOString(),
      });
    }
    n++;
  }
  return out;
}

function readDemo(): Booking[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const s = seed();
  writeDemo(s);
  return s;
}

function writeDemo(b: Booking[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {}
}

/* ---------- public API (same shape for demo and Supabase) ---------- */

export async function listBookings(filter?: { email?: string }): Promise<Booking[]> {
  if (supabase) {
    let q = supabase.from("bookings").select("*").order("starts_at");
    if (filter?.email) q = q.eq("user_email", filter.email);
    const { data, error } = await q;
    if (error) throw error;
    return data as Booking[];
  }
  const all = readDemo().sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  return filter?.email ? all.filter((b) => b.user_email === filter.email) : all;
}

export async function takenSlots(day: Date): Promise<string[]> {
  const all = await listBookings();
  const k = dayKey(day);
  return all
    .filter((b) => b.status !== "cancelled" && dayKey(new Date(b.starts_at)) === k)
    .map((b) => {
      const d = new Date(b.starts_at);
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    });
}

export async function createBooking(input: Omit<Booking, "id" | "created_at" | "status">): Promise<Booking> {
  const row: Booking = { ...input, id: crypto.randomUUID(), status: "pending", created_at: new Date().toISOString() };
  if (supabase) {
    const { data, error } = await supabase.from("bookings").insert(row).select().single();
    if (error) throw error;
    return data as Booking;
  }
  writeDemo([...readDemo(), row]);
  return row;
}

export async function setStatus(id: string, status: Booking["status"]) {
  if (supabase) {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) throw error;
    return;
  }
  writeDemo(readDemo().map((b) => (b.id === id ? { ...b, status } : b)));
}

/* ---------- auth ---------- */

export async function signIn(email: string, password: string): Promise<User> {
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const role = (data.user.app_metadata?.role as User["role"]) ?? "client";
    const user: User = { email, name: (data.user.user_metadata?.name as string) ?? email.split("@")[0], role };
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return user;
  }
  if (password.length < 4) throw new Error("Password must be at least 4 characters.");
  const role: User["role"] = email.startsWith("admin@") ? "admin" : "client";
  const name = role === "admin" ? "Studio Admin" : email === "demo@tidewell.app" ? "Demo Client" : email.split("@")[0];
  const user: User = { email, name, role };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function currentUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
  localStorage.removeItem(USER_KEY);
}

export function serviceById(id: string) {
  return SERVICES.find((s) => s.id === id)!;
}
