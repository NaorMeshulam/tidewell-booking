import type { Booking } from "./data";

export const statusStyle: Record<Booking["status"], string> = {
  confirmed: "bg-teal/10 text-teal",
  pending: "bg-apricot/25 text-[#8a4f12]",
  cancelled: "bg-ink/5 text-ink/40",
};
