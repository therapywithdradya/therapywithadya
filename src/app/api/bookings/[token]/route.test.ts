import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockRpc = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    rpc: mockRpc,
  }),
}));

const mockFetchRazorpayOrderPayments = vi.fn();
vi.mock("@/lib/razorpay/client", () => ({
  fetchRazorpayOrderPayments: (orderId: string) =>
    mockFetchRazorpayOrderPayments(orderId),
}));

const mockConfirmBooking = vi.fn();
vi.mock("@/lib/booking/confirm", () => ({
  confirmBooking: (args: unknown) => mockConfirmBooking(args),
}));

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

import { GET } from "./route";

describe("GET /api/bookings/[token]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ userId: null });
  });

  const sampleBooking = {
    id: "booking-123",
    booking_status: "confirmed",
    payment_status: "paid",
    session_name: "Individual Therapy",
    start_at: "2026-11-05T04:30:00.000Z",
    end_at: "2026-11-05T05:30:00.000Z",
    timezone: "Asia/Kolkata",
    customer_name: "Aditi Sharma",
    razorpay_order_id: "order_abc",
    hold_expires_at: null,
    calendar_sync_status: "created",
    duration_minutes: 60,
    amount_paise: 200000,
    needs_manual_review: false,
  };

  it("returns sanitized booking details for a valid token", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: true,
        booking: sampleBooking,
      },
      error: null,
    });

    const req = new Request("https://example.com/api/bookings/valid_token_12345");
    const res = await GET(req, {
      params: Promise.resolve({ token: "valid_token_12345" }),
    });

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.booking.customerName).toBe("Aditi Sharma");
    expect(body.booking.bookingStatus).toBe("confirmed");
    expect(body.booking.paymentStatus).toBe("paid");
    expect(body.booking.calendarSyncStatus).toBe("created");
    expect(body.booking.durationMinutes).toBe(60);
    expect(body.booking.amountPaise).toBe(200000);
    expect(mockFetchRazorpayOrderPayments).not.toHaveBeenCalled();
  });

  it.each([
    [null, 401],
    ["user_2", 404],
    ["user_1", 200],
  ])("owned booking opened by %j returns %i", async (userId, status) => {
    mockAuth.mockResolvedValue({ userId });
    mockRpc.mockResolvedValueOnce({
      data: { ok: true, booking: { ...sampleBooking, owner_user_id: "user_1" } },
      error: null,
    });
    const res = await GET(new Request("https://example.com"), {
      params: Promise.resolve({ token: "valid_token_12345" }),
    });
    expect(res.status).toBe(status);
    const text = await res.text();
    expect(text).not.toContain("user_1");
    if (status !== 200) expect(text).not.toContain("Aditi");
  });

  it("triggers recovery path when booking is pending with an order ID and payment is captured", async () => {
    const pendingBooking = {
      ...sampleBooking,
      booking_status: "pending",
      payment_status: "unpaid",
      razorpay_order_id: "order_pending_123",
    };

    const confirmedBooking = {
      ...sampleBooking,
      booking_status: "confirmed",
      payment_status: "paid",
    };

    mockRpc
      .mockResolvedValueOnce({
        data: { ok: true, booking: pendingBooking },
        error: null,
      })
      .mockResolvedValueOnce({
        data: { ok: true, booking: confirmedBooking },
        error: null,
      });

    mockFetchRazorpayOrderPayments.mockResolvedValueOnce([
      {
        id: "pay_captured_99",
        amount: 250000,
        status: "captured",
        captured: true,
      },
    ]);

    mockConfirmBooking.mockResolvedValueOnce({
      ok: true,
      code: "confirmed",
      bookingId: "booking-123",
      alreadyConfirmed: false,
    });

    const req = new Request("https://example.com/api/bookings/valid_token_12345");
    const res = await GET(req, {
      params: Promise.resolve({ token: "valid_token_12345" }),
    });

    expect(res.status).toBe(200);
    expect(mockFetchRazorpayOrderPayments).toHaveBeenCalledWith("order_pending_123");
    expect(mockConfirmBooking).toHaveBeenCalledWith({
      razorpayOrderId: "order_pending_123",
      razorpayPaymentId: "pay_captured_99",
      amountPaise: 250000,
      source: "recovery",
    });

    const body = await res.json();
    expect(body.booking.bookingStatus).toBe("confirmed");
  });

  it("returns 404 for unknown or expired tokens", async () => {
    mockRpc.mockResolvedValueOnce({
      data: { ok: false, code: "not_found" },
      error: null,
    });

    const req = new Request("https://example.com/api/bookings/unknown_token");
    const res = await GET(req, {
      params: Promise.resolve({ token: "unknown_token" }),
    });

    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error).toBe("not_found");
  });
});
