# Tidewell — booking app with login and admin dashboard (demo)

Live demo: https://naormeshulam.github.io/tidewell-booking/

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase.

- Clients pick a treatment, a day and a free time slot, then sign in and book.
- "My bookings" shows upcoming and past sessions, with cancel.
- Admin dashboard: today's schedule, revenue for the last 7 days, bookings per day chart, popular treatments, search and filter, approve or decline pending bookings.

## Run
```
npm install
npm run dev
```
With no environment variables it runs in demo mode with seeded data in the browser (any email signs in; `admin@tidewell.app` opens the dashboard).

## Connect Supabase
1. Run `supabase/schema.sql` in the Supabase SQL editor (table, unique slot index, row level security).
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
3. Give admin users `app_metadata.role = "admin"`.
