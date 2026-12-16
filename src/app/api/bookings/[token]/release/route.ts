import { NextResponse } from "next/server";
import { denyUnlessOwner } from "@/lib/auth";
import { confirmBooking } from "@/lib/booking/confirm";
import { hashConfirmationToken } from "@/lib/booking/token";
import { fetchRazorpayOrderPayments } from "@/lib/razorpay/client";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { BookingByTokenResult } from "@/types/database";

const headers = { "Cache-Control": "private, no-store" };

/**
 * Frees the slot when checkout fails or is closed.
 * If Razorpay already has the money (the client closed the window right after
 * paying), the slot is kept and the client is sent to the confirmation page.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
): Promise<Response> {
  const { token } = await params;
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase.rpc("get_booking_by_token_hash", {
    p_token_hash: hashConfirmationToken(token),
  });
  if (error || !data) {
    return NextResponse.json({ error: "database_error" }, { status: 500, headers });
  }

  const lookup = data as BookingByTokenResult;
  if (!lookup.ok) {
    return NextResponse.json({ error: "not_found" }, { status: 404, headers });
  }

  const { booking } = lookup;

  const denied = await denyUnlessOwner(booking.owner_user_id);
  if (denied) {
    return denied;
  }

  const orderId = booking.razorpay_order_id;

  if (orderId) {
    try {
      const payments = await fetchRazorpayOrderPayments(orderId);
      const captured = payments.find((p) => p.captured || p.status === "captured");
      if (captured) {
        await confirmBooking({
          razorpayOrderId: orderId,
          razorpayPaymentId: captured.id,
          amountPaise: captured.amount,
          source: "recovery",
        });
      }
      if (captured || payments.some((p) => p.status === "authorized")) {
        return NextResponse.json({ ok: true, released: false, paid: true }, { headers });
      }
    } catch (err) {
      // A payment that turns up later is still handled by the webhook.
      console.error("[Bookings] Payment check before release failed:", err);
    }
  }

  const { error: releaseError } = await supabase.rpc("release_pending_booking", {
    p_booking_id: booking.id,
  });
  if (releaseError) {
    return NextResponse.json({ error: "database_error" }, { status: 500, headers });
  }

  return NextResponse.json({ ok: true, released: true, paid: false }, { headers });
}
