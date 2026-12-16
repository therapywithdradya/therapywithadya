import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { filled } from "@/content/site";
import { bookingRules } from "@/lib/booking/booking-rules";
import {
  getMyBookings,
  getMyBookingStatus,
  splitBookings,
  type MyBooking,
  type MyBookingStatus,
} from "@/lib/booking/my-bookings";
import { clockMs, formatDuration, formatPriceFromPaise } from "@/lib/format";
import { getOrCreateProfile } from "@/lib/profile";
import { wash } from "@/lib/section-wash";
import { getSiteContent } from "@/lib/site-content.server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false, follow: false },
};

const statusLabels: Record<MyBookingStatus, { label: string; className: string }> = {
  confirmed: { label: "Confirmed", className: "bg-success text-on-primary" },
  attention: { label: "Needs attention", className: "bg-[#FBE3B6] text-[#5c4313]" },
  cancelled: { label: "Cancelled", className: "border border-border bg-white text-muted" },
  refunded: { label: "Refunded", className: "border border-border bg-white text-muted" },
};

const linkClass =
  "font-medium text-ink underline underline-offset-4 [overflow-wrap:anywhere] hover:text-pink-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** All sessions are shown in the practice's time zone, as on the booking page. */
function formatPart(iso: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", { timeZone: bookingRules.timezone, ...options }).format(
    new Date(iso),
  );
}

function BookingItem({ booking }: { booking: MyBooking }) {
  const { label, className } = statusLabels[getMyBookingStatus(booking)];
  const time = { hour: "numeric", minute: "2-digit", hour12: true } as const;

  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-x-4 px-4 py-5 sm:grid-cols-[4.5rem_1fr_auto] sm:gap-x-6 sm:px-6">
      {/* Calendar-style date. The full date is in the text beside it. */}
      <div aria-hidden="true" className="text-center font-heading text-ink">
        <span className="block text-3xl leading-none font-semibold sm:text-4xl">
          {formatPart(booking.starts_at, { day: "numeric" })}
        </span>
        <span className="mt-1 block text-sm text-muted">
          {formatPart(booking.starts_at, { month: "short" })}
        </span>
      </div>

      <div className="min-w-0">
        <h3 className="font-heading text-lg leading-snug font-semibold text-ink [overflow-wrap:anywhere]">
          {booking.session_name}
        </h3>
        <p className="mt-1 text-sm text-muted">
          <time dateTime={booking.starts_at}>
            {formatPart(booking.starts_at, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        </p>
        <p className="text-sm text-muted">
          {formatPart(booking.starts_at, time)} to {formatPart(booking.ends_at, time)} (IST),{" "}
          <span className="whitespace-nowrap">{formatDuration(booking.duration_minutes)}</span>
        </p>
      </div>

      <div className="col-start-2 mt-3 flex items-center gap-3 sm:col-start-3 sm:mt-0 sm:flex-col sm:items-end sm:gap-2">
        <span className={cn("rounded-full px-3 py-1 text-sm font-medium whitespace-nowrap", className)}>
          {label}
        </span>
        <span className="font-heading font-semibold text-ink">
          {formatPriceFromPaise(booking.amount_paise)}
        </span>
      </div>

      {getMyBookingStatus(booking) === "attention" ? (
        <p className="col-start-2 mt-3 max-w-prose text-sm text-ink sm:col-end-4">
          We could not confirm this time, so the session is not booked yet. Dr. Adya will contact
          you to arrange a new time or a refund. You do not need to pay again.
        </p>
      ) : null}
    </li>
  );
}

function BookingList({ bookings, className }: { bookings: MyBooking[]; className?: string }) {
  return (
    <ul className={cn("mt-4 divide-y divide-border rounded-card border border-border", className)}>
      {bookings.map((booking) => (
        <BookingItem key={booking.id} booking={booking} />
      ))}
    </ul>
  );
}

export default async function MyBookingsPage() {
  // Sends logged-out visitors to log in, then back here
  const { userId } = await auth.protect();
  const profile = await getOrCreateProfile(userId);

  const [bookings, content] = await Promise.all([getMyBookings(profile.id), getSiteContent()]);
  const { upcoming, past } = splitBookings(bookings, clockMs());
  const email = filled(content.contact.email) ? content.contact.email.trim() : null;
  const phone = filled(content.contact.phone) ? content.contact.phone.trim() : null;

  return (
    <div className={`min-h-[70vh] py-12 md:py-20 ${wash("sage")}`}>
      <Container>
        <div className="mx-auto max-w-4xl">
          <h1 className="font-heading text-heading text-ink">My bookings</h1>
          <p className="mt-3 max-w-prose text-muted">
            To cancel or reschedule, please contact us
            {email ? (
              <>
                {" "}at{" "}
                <a href={`mailto:${email}`} className={linkClass}>{email}</a>
              </>
            ) : null}
            {phone ? (
              <>
                {email ? " or " : " on "}
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>{phone}</a>
              </>
            ) : null}
            {!email && !phone ? (
              <>
                {" "}through the{" "}
                <Link href="/contact" className={linkClass}>contact page</Link>
              </>
            ) : null}
            .
          </p>

          <section aria-labelledby="upcoming-title" className="mt-10">
            <h2 id="upcoming-title" className="font-heading text-xl font-semibold text-ink">
              Upcoming
            </h2>
            {upcoming.length > 0 ? (
              <BookingList bookings={upcoming} className="bg-white shadow-soft" />
            ) : (
              <div className="mt-4 flex flex-col items-start gap-4 rounded-card border border-border bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-ink">You have no upcoming sessions.</p>
                <Button href="/book">Book a session</Button>
              </div>
            )}
          </section>

          {past.length > 0 ? (
            <section aria-labelledby="past-title" className="mt-12">
              <h2 id="past-title" className="font-heading text-xl font-semibold text-ink">
                Past and cancelled
              </h2>
              <BookingList bookings={past} className="bg-background/60" />
            </section>
          ) : null}
        </div>
      </Container>
    </div>
  );
}
