"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/data";
import { useUser } from "./useUser";

export default function Header() {
  const user = useUser();
  const path = usePathname();
  const router = useRouter();
  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
        path === href ? "bg-teal text-white" : "text-ink/70 hover:bg-white"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-sand/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-teal">
          <svg width="30" height="30" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#1f4d45" /><path d="M7 18c3-4 6-4 9 0s6 4 9 0" stroke="#f2a65a" strokeWidth="2.6" fill="none" strokeLinecap="round" /></svg>
          Tidewell
        </Link>
        <nav className="flex items-center gap-1">
          {link("/", "Book")}
          {user && link("/bookings", "My bookings")}
          {user?.role === "admin" && link("/admin", "Dashboard")}
          {user ? (
            <button
              onClick={async () => {
                await signOut();
                window.dispatchEvent(new Event("tidewell-auth"));
                router.push("/");
              }}
              className="ml-2 flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-sm font-medium shadow-sm"
              title="Sign out"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-apricot font-semibold text-ink">
                {user.name[0]?.toUpperCase()}
              </span>
              Sign out
            </button>
          ) : (
            user === null && (
              <Link href="/login" className="ml-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
                Sign in
              </Link>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
