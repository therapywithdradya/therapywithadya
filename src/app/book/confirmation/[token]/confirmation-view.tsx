"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Calendar,
  Clock,
  User,
  AlertTriangle,
  Loader2,
  CalendarCheck,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import { SIGN_IN_URL } from "@/lib/auth-urls";
import { packageNote } from "@/lib/booking/packages";
import { formatDuration, formatPriceFromPaise } from "@/lib/format";
import { useAuthFetch } from "@/lib/use-auth-fetch";

type BookingData = {
  id: string;
  bookingStatus: string;
  paymentStatus: string;
  sessionName: string;
  startAt: string;
  endAt: string;
  timezone: string;
  customerName: string;
  calendarSyncStatus: string;
  holdExpiresAt: string | null;
  durationMinutes: number;
  amountPaise: number;
  packageSessions?: number;
  needsAttention: boolean;
};

const MAX_POLLS = 5;

type StatusLink = { href: string; label: string };

/** Shared card for every state that is not a confirmed booking. */
function StatusCard({
  icon,
  title,
  children,
  primary,
  secondary,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  primary: StatusLink;
  secondary?: StatusLink;
}) {
  return (
    <div
      role="status"
      className="mx-auto max-w-xl space-y-6 rounded-2xl border border-border bg-surface/60 p-6 shadow-elevation-card sm:p-8"
    >
      <div className="flex items-start gap-3">
        {icon}
        <h1 className="text-2xl font-serif text-ink">{title}</h1>
      </div>
      <div className="space-y-3 text-sm leading-relaxed text-muted">{children}</div>
      <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
        {secondary && (
          <Link
            href={secondary.href}
            className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-surface"
          >
            {secondary.label}
          </Link>
        )}
        <Link
          href={primary.href}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
        >
          {primary.label}
        </Link>
      </div>
    </div>
  );
}

export function ConfirmationView({ token }: { token: string }) {
  const authFetch = useAuthFetch();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [pollCount, setPollCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchStatus() {
      try {
        const res = await authFetch(`/api/bookings/${encodeURIComponent(token)}`);
        if (res.status === 401) {
          // This booking belongs to an account: log in, then come back here
          window.location.replace(
            `${SIGN_IN_URL}?redirect_url=${encodeURIComponent(window.location.href)}`,
          );
          return;
        }
        if (!res.ok) {
          const errData = (await res.json().catch(() => ({}))) as { message?: string };
          throw new Error(errData.message || "Failed to locate reservation.");
        }
        const data = (await res.json()) as { ok: boolean; booking: BookingData };
        if (isMounted) {
          setBooking(data.booking);
          setLoading(false);

          // If still pending, poll every 3 seconds up to MAX_POLLS times
          if (
            data.booking.bookingStatus === "pending" &&
            pollCount < MAX_POLLS
          ) {
            setTimeout(() => {
              if (isMounted) {
                setPollCount((prev) => prev + 1);
              }
            }, 3000);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Unable to load confirmation.");
          setLoading(false);
        }
      }
    }

    fetchStatus();

    return () => {
      isMounted = false;
    };
  }, [token, pollCount, authFetch]);

  function formatTime(isoString: string): string {
    const d = new Date(isoString);
    return d.toLocaleTimeString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  function formatFullDate(isoString: string): string {
    const d = new Date(isoString);
    return d.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface/50 p-12 text-center shadow-elevation-card">
        <Loader2 className="mx-auto size-10 animate-spin text-primary" />
        <h2 className="mt-4 text-xl font-serif text-ink">Verifying Reservation...</h2>
        <p className="mt-2 text-sm text-muted">Confirming payment and synchronizing calendar invitation.</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-error/30 bg-error/10 p-8 text-center shadow-elevation-card">
        <AlertTriangle className="mx-auto size-10 text-error" />
        <h2 className="mt-4 text-xl font-serif text-ink">Booking Lookup Failed</h2>
        <p className="mt-2 text-sm text-error/90">{error || "Could not find a booking matching this link."}</p>
        <Link
          href="/book"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
        >
          Return to Booking Page
        </Link>
      </div>
    );
  }

  if (booking.bookingStatus !== "confirmed") {
    // Paid, but the slot could not be confirmed
    if (booking.needsAttention || booking.bookingStatus === "failed") {
      return (
        <StatusCard
          icon={<AlertTriangle className="size-8 shrink-0 text-primary" aria-hidden="true" />}
          title="We received your payment, but could not confirm this time"
          primary={{ href: "/contact", label: "Contact us" }}
        >
          <p>
            The time you chose is no longer available, so your session is not booked yet.
            Dr. Adya will contact you to arrange a new time or a refund. You do not need to
            pay again.
          </p>
          <p>Booking reference: {booking.id.slice(0, 8).toUpperCase()}</p>
        </StatusCard>
      );
    }

    if (booking.bookingStatus === "pending") {
      return (
        <StatusCard
          icon={<Loader2 className="size-8 shrink-0 animate-spin text-primary" aria-hidden="true" />}
          title="We are confirming your payment"
          primary={{ href: "/contact", label: "Contact us" }}
        >
          <p>
            This usually takes a few seconds. If you have paid, please do not pay again. Your
            booking is confirmed automatically once the payment arrives, and we will email you.
          </p>
          {pollCount >= MAX_POLLS && (
            <button
              type="button"
              onClick={() => setPollCount(0)}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Check again
            </button>
          )}
        </StatusCard>
      );
    }

    return (
      <StatusCard
        icon={<AlertTriangle className="size-8 shrink-0 text-primary" aria-hidden="true" />}
        title="This booking was not completed"
        primary={{ href: "/book", label: "Try again" }}
        secondary={{ href: "/contact", label: "Contact us" }}
      >
        <p>
          We have not received a payment, so the slot was released. If money has left your
          account, please contact us before paying again.
        </p>
      </StatusCard>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border bg-surface/50 p-8 shadow-elevation-card backdrop-blur-md md:p-12 space-y-8">
      {/* Success Badge */}
      <div className="text-center space-y-3">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-accent/20 text-accent">
          <CheckCircle2 className="size-10" />
        </div>
        <span className="inline-block rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent border border-accent/20">
          Confirmed & Reserved
        </span>
        <h1 className="text-3xl font-serif text-ink">Your Appointment is Set</h1>
        <p className="text-sm text-muted">
          Thank you, <span className="text-ink font-medium">{booking.customerName}</span>. Your session has been confirmed.
        </p>
      </div>

      {/* Appointment Card */}
      <div className="rounded-xl border border-border bg-background/60 p-6 space-y-4">
        <div className="border-b border-border/50 pb-4">
          <span className="text-xs uppercase font-medium tracking-wider text-accent">Session Offering</span>
          <h2 className="text-xl font-serif font-medium text-ink mt-0.5">{booking.sessionName}</h2>
          <span className="text-xs text-muted">Consultant: Dr. Adya Vats (Clinical Psychologist)</span>
        </div>

        {booking.packageSessions ? (
          <p className="text-sm text-ink">{packageNote(booking.packageSessions)}</p>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2 text-sm">
          <div className="flex items-center gap-2.5 text-ink">
            <Calendar className="size-4 text-primary shrink-0" />
            <span>{formatFullDate(booking.startAt)}</span>
          </div>
          <div className="flex items-center gap-2.5 text-ink">
            <Clock className="size-4 text-primary shrink-0" />
            <span>
              {formatTime(booking.startAt)} – {formatTime(booking.endAt)} (IST),{" "}
              <span className="whitespace-nowrap">{formatDuration(booking.durationMinutes)}</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5 text-ink">
            <User className="size-4 text-muted shrink-0" />
            <span>{booking.customerName}</span>
          </div>
          <div className="flex items-center gap-2.5 text-ink">
            <IndianRupee className="size-4 text-primary shrink-0" aria-hidden="true" />
            <span>{formatPriceFromPaise(booking.amountPaise)} paid</span>
          </div>
          <div className="flex items-center gap-2.5 text-ink">
            <CalendarCheck className="size-4 text-accent shrink-0" />
            <span className="text-xs text-accent">
              {booking.calendarSyncStatus === "created"
                ? "Calendar invite sent"
                : "Dr. Adya will send your calendar details"}
            </span>
          </div>
        </div>
      </div>

      {/* Guidance Notes */}
      <div className="rounded-xl border border-border/60 bg-surface/40 p-5 text-xs text-muted space-y-2">
        <h3 className="font-semibold text-ink text-sm">Session Preparation & Guidelines:</h3>
        <ul className="list-disc pl-4 space-y-1">
          <li>Dr. Adya will share your private meeting link before the session.</li>
          <li>Please find a quiet, private, and comfortable space with stable internet 5 minutes before your slot.</li>
          <li>Rescheduling or cancellation requires at least 24 hours prior notice.</li>
        </ul>
      </div>

      {/* Action CTA */}
      <div className="flex items-center justify-between border-t border-border pt-6">
        <Link
          href="/"
          className="text-sm font-medium text-muted hover:text-ink transition"
        >
          Return to Home
        </Link>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary transition hover:bg-primary-hover shadow-elevation-soft"
        >
          Need to Ask a Question? <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
