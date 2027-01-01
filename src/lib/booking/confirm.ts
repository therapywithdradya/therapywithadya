import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { fetchRazorpayPayment } from "@/lib/razorpay/client";
import { createCalendarBookingEvent } from "@/lib/calendar/google";
import { isCalendarFree } from "@/lib/availability/requested-slot";
import {
  sendAttentionEmail,
  sendBookingNotificationEmails,
} from "@/lib/notifications/email";
import { resolveDynamicSessionBySlug } from "@/lib/site-content.server";
import type { ConfirmBookingPaymentResult } from "@/types/database";

export type ConfirmBookingParams = {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountPaise?: number;
  source: "verify" | "webhook" | "recovery";
};

export type ConfirmBookingResponse = {
  ok: boolean;
  code: string;
  bookingId: string | null;
  alreadyConfirmed: boolean;
};

/**
 * Shared, idempotent booking confirmation function.
 * Called by:
 * 1. /api/payments/verify (Path 1: Checkout redirect)
 * 2. /api/webhooks/razorpay (Path 2: Webhooks)
 * 3. /api/bookings/[token] (Path 3: Browser recovery)
 *
 * Guarantees:
 * - Payment must be captured in INR with matching amount.
 * - Double confirmation is a no-op (does not duplicate calendar event).
 * - Paid bookings whose slot was lost are marked failed + refund_pending and the
 *   practitioner is emailed once, so she can refund or reschedule by hand.
 * - Calendar sync failure never rolls back the confirmed payment.
 */
export async function confirmBooking({
  razorpayOrderId,
  razorpayPaymentId,
  amountPaise,
}: ConfirmBookingParams): Promise<ConfirmBookingResponse> {
  const supabase = getSupabaseAdmin();

  // 1. Resolve and verify amount from Razorpay if not provided or to ensure verification
  let verifiedAmountPaise = amountPaise;
  if (verifiedAmountPaise === undefined) {
    const payment = await fetchRazorpayPayment(razorpayPaymentId);
    if (payment.order_id !== razorpayOrderId) {
      return {
        ok: false,
        code: "order_mismatch",
        bookingId: null,
        alreadyConfirmed: false,
      };
    }
    if (payment.status !== "captured" && !payment.captured) {
      return {
        ok: false,
        code: "payment_not_captured",
        bookingId: null,
        alreadyConfirmed: false,
      };
    }
    if (payment.currency !== "INR") {
      return {
        ok: false,
        code: "currency_mismatch",
        bookingId: null,
        alreadyConfirmed: false,
      };
    }
    verifiedAmountPaise = payment.amount;
  }

  // 2. Re-check Google Calendar, then call the database atomic confirmation function
  const slotFree = await isSlotStillFree(razorpayOrderId);
  const { data: dbResult, error: dbError } = await supabase.rpc(
    "confirm_booking_payment",
    {
      p_razorpay_order_id: razorpayOrderId,
      p_razorpay_payment_id: razorpayPaymentId,
      p_amount_paise: verifiedAmountPaise,
      p_currency: "INR",
      p_slot_free: slotFree,
    },
  );

  if (dbError || !dbResult) {
    throw new Error(
      `confirm_booking_payment RPC failed: ${dbError?.message ?? "no data"}`,
      { cause: dbError },
    );
  }

  const result = dbResult as ConfirmBookingPaymentResult;

  // 3. If newly confirmed, trigger Google Calendar event creation and email notifications
  if (result.ok && result.code === "confirmed" && result.booking_id) {
    const calendarSynced = await syncCalendarEvent(result.booking_id);
    await dispatchConfirmationEmails(result.booking_id, calendarSynced);
  } else if (result.notify && result.booking_id) {
    await dispatchAttentionEmail(result.booking_id, razorpayPaymentId);
  }

  return {
    ok: result.ok,
    code: result.code,
    bookingId: result.booking_id,
    alreadyConfirmed: result.already_confirmed,
  };
}

/**
 * Re-checks the practitioner's calendar just before confirming.
 * Returns true when Google cannot be reached: the client has paid and the slot
 * is held in our own database, so an outage must not turn into a refund.
 * If the booking was confirmed a moment ago, our own calendar event shows as
 * busy here; confirm_booking_payment ignores this flag for confirmed bookings.
 */
async function isSlotStillFree(razorpayOrderId: string): Promise<boolean> {
  try {
    const { data } = await getSupabaseAdmin()
      .from("bookings")
      .select("booking_status, starts_at, ends_at")
      .eq("razorpay_order_id", razorpayOrderId)
      .maybeSingle();

    if (!data || data.booking_status === "confirmed") {
      return true;
    }
    return await isCalendarFree({
      start: new Date(data.starts_at),
      end: new Date(data.ends_at),
    });
  } catch (err) {
    console.error("[Bookings] Calendar re-check failed; confirming anyway:", err);
    return true;
  }
}

/**
 * Syncs Google Calendar event for a confirmed booking.
 * Fail-safe: calendar failure is recorded in DB without rolling back confirmation.
 * Returns whether the event was created.
 */
async function syncCalendarEvent(bookingId: string): Promise<boolean> {
  const supabase = getSupabaseAdmin();

  const { data: booking, error: fetchError } = await supabase
    .from("bookings")
    .select(
      "id, session_name, customer_name, customer_email, starts_at, ends_at, timezone, razorpay_order_id",
    )
    .eq("id", bookingId)
    .single();

  if (fetchError || !booking) {
    await supabase.rpc("mark_calendar_failed", {
      p_booking_id: bookingId,
      p_error: `Failed to load booking for calendar sync: ${fetchError?.message ?? "not found"}`,
    });
    return false;
  }

  try {
    const calendarEvent = await createCalendarBookingEvent({
      bookingId: booking.id,
      sessionName: booking.session_name,
      customerName: booking.customer_name,
      customerEmail: booking.customer_email,
      startsAt: new Date(booking.starts_at),
      endsAt: new Date(booking.ends_at),
      timezone: booking.timezone,
      razorpayOrderId: booking.razorpay_order_id,
    });

    await supabase.rpc("mark_calendar_synced", {
      p_booking_id: booking.id,
      p_google_event_id: calendarEvent.googleEventId,
    });
    return true;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await supabase.rpc("mark_calendar_failed", {
      p_booking_id: booking.id,
      p_error: errorMessage,
    });
    return false;
  }
}

/** Loads the fields the emails need. Returns null (and logs) when that fails. */
async function loadEmailDetails(bookingId: string) {
  const { data: booking, error } = await getSupabaseAdmin()
    .from("bookings")
    .select(
      "id, session_slug, session_name, customer_name, customer_email, customer_phone, duration_minutes, amount_paise, starts_at, ends_at, timezone, review_reason",
    )
    .eq("id", bookingId)
    .single();

  if (error || !booking) {
    console.error(
      "[Notifications] Failed to load booking for email dispatch:",
      error?.message ?? "not found",
    );
    return null;
  }

  const session = await resolveDynamicSessionBySlug(booking.session_slug);

  return {
    reviewReason: booking.review_reason,
    details: {
      bookingId: booking.id,
      customerName: booking.customer_name,
      customerEmail: booking.customer_email,
      customerPhone: booking.customer_phone,
      sessionName: booking.session_name,
      durationMinutes: booking.duration_minutes,
      amountPaise: booking.amount_paise,
      startsAt: new Date(booking.starts_at),
      endsAt: new Date(booking.ends_at),
      timezone: booking.timezone,
      packageSessions: session?.packageSessions,
    },
  };
}

/**
 * Dispatches email notifications for confirmed booking.
 * Fail-safe: errors do not bubble up or affect the booking confirmation.
 */
async function dispatchConfirmationEmails(
  bookingId: string,
  calendarSynced: boolean,
): Promise<void> {
  try {
    const loaded = await loadEmailDetails(bookingId);
    if (loaded) {
      await sendBookingNotificationEmails({ ...loaded.details, calendarSynced });
    }
  } catch (err) {
    console.error("[Notifications] Unexpected error dispatching emails:", err);
  }
}

/** Tells the practitioner that a paid booking needs a refund or a new time. Never throws. */
async function dispatchAttentionEmail(
  bookingId: string,
  razorpayPaymentId: string,
): Promise<void> {
  try {
    const loaded = await loadEmailDetails(bookingId);
    if (loaded) {
      await sendAttentionEmail({
        ...loaded.details,
        reason: loaded.reviewReason ?? "Payment needs a manual check",
        razorpayPaymentId,
      });
    }
  } catch (err) {
    console.error("[Notifications] Unexpected error sending attention email:", err);
  }
}
