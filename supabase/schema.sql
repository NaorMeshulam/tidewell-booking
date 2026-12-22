-- Tidewell booking demo: Supabase schema
-- Run in the Supabase SQL editor, then set NEXT_PUBLIC_SUPABASE_URL and
-- NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local. Admins get app_metadata.role = 'admin'.

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  customer_name text not null,
  service_id text not null,
  starts_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- One active booking per time slot
create unique index if not exists bookings_slot_unique
  on public.bookings (starts_at) where status <> 'cancelled';

alter table public.bookings enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
$$;

-- Clients see and create their own bookings; admins see and manage all.
create policy "read own or admin" on public.bookings
  for select using (user_email = auth.jwt() ->> 'email' or public.is_admin());

create policy "insert own" on public.bookings
  for insert with check (user_email = auth.jwt() ->> 'email');

create policy "admin updates" on public.bookings
  for update using (public.is_admin());
