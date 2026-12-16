import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { BookingRow } from "@/types/database";

/** Only what the page shows. Never add customer_note or the internal review fields. */
const COLUMNS =
  "id, session_name, starts_at, ends_at, duration_minutes, amount_paise, booking_status, payment_status, cancel_reason";

export type MyBooking = Pick<
  BookingRow,
  | "id"
  | "session_name"
  | "starts_at"
  | "ends_at"
  | "duration_minutes"
  | "amount_paise"
  | "booking_status"
  | "payment_status"
  | "cancel_reason"
>;

export type MyBookingStatus = "confirmed" | "attention" | "cancelled" | "refunded";

export function getMyBookingStatus(booking: MyBooking): MyBookingStatus {
  if (booking.payment_status === "refunded") return "refunded";
  if (booking.booking_status === "confirmed") return "confirmed";
  if (booking.cancel_reason === "operator" || booking.cancel_reason === "customer_request") {
    return "cancelled";
  }
  // Money arrived, or may have, but the session is not booked
  return "attention";
}

/**
 * Upcoming: sessions still to come, soonest first, including ones Dr. Adya has to sort out.
 * Past: everything else, latest first. Cancelled and refunded sessions go here whatever
 * their date, so "upcoming" only lists sessions the client may attend.
 */
export function splitBookings(bookings: MyBooking[], nowMs: number) {
  const upcoming: MyBooking[] = [];
  const past: MyBooking[] = [];
  for (const booking of bookings) {
    const status = getMyBookingStatus(booking);
    const isOpen = status === "confirmed" || status === "attention";
    (isOpen && Date.parse(booking.ends_at) > nowMs ? upcoming : past).push(booking);
  }
  const byStart = (a: MyBooking, b: MyBooking) => Date.parse(a.starts_at) - Date.parse(b.starts_at);
  return { upcoming: upcoming.sort(byStart), past: past.sort((a, b) => byStart(b, a)) };
}

/**
 * One client's bookings. Pass the profile ID from the verified session only.
 * Leaves out checkouts that were started but never paid for.
 */
export async function getMyBookings(profileId: string): Promise<MyBooking[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("bookings")
    .select(COLUMNS)
    .eq("profile_id", profileId)
    .or("payment_status.in.(paid,refund_pending,refunded),needs_manual_review.is.true")
    .order("starts_at", { ascending: false });
  if (error) {
    throw new Error("Could not load the client's bookings.", { cause: error });
  }
  return data as MyBooking[];
}
