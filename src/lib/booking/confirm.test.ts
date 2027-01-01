import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockRpc = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    rpc: mockRpc,
    from: mockFrom,
  }),
}));

const mockFetchRazorpayPayment = vi.fn();
vi.mock("@/lib/razorpay/client", () => ({
  fetchRazorpayPayment: (id: string) => mockFetchRazorpayPayment(id),
}));

const mockCreateCalendarBookingEvent = vi.fn();
vi.mock("@/lib/calendar/google", () => ({
  createCalendarBookingEvent: (args: unknown) => mockCreateCalendarBookingEvent(args),
}));

const mockIsCalendarFree = vi.fn();
vi.mock("@/lib/availability/requested-slot", () => ({
  isCalendarFree: (range: unknown) => mockIsCalendarFree(range),
}));

const mockSendEmails = vi.fn();
const mockSendAttention = vi.fn();
vi.mock("@/lib/notifications/email", () => ({
  sendBookingNotificationEmails: (args: unknown) => mockSendEmails(args),
  sendAttentionEmail: (args: unknown) => mockSendAttention(args),
}));

vi.mock("@/lib/site-content.server", () => ({
  resolveDynamicSessionBySlug: async () => undefined,
}));

import { confirmBooking } from "./confirm";

describe("confirmBooking", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockIsCalendarFree.mockResolvedValue(true);
    mockFrom.mockReturnValue({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    });
  });

  it("confirms a booking and triggers calendar event creation on new confirmation", async () => {
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "confirm_booking_payment") {
        return Promise.resolve({
          data: {
            ok: true,
            code: "confirmed",
            booking_id: "book-uuid-123",
            already_confirmed: false,
          },
          error: null,
        });
      }
      if (rpcName === "mark_calendar_synced") {
        return Promise.resolve({ data: { ok: true, code: "synced" }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    const mockSingle = vi.fn().mockResolvedValue({
      data: {
        id: "book-uuid-123",
        session_name: "Individual Therapy",
        customer_name: "Aditi Sharma",
        customer_email: "aditi@example.com",
        starts_at: "2026-11-05T04:30:00.000Z",
        ends_at: "2026-11-05T05:30:00.000Z",
        timezone: "Asia/Kolkata",
        razorpay_order_id: "order_123",
      },
      error: null,
    });

    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: mockSingle,
        }),
      }),
    });

    mockCreateCalendarBookingEvent.mockResolvedValue({
      googleEventId: "bookinga1b2c3",
    });

    const result = await confirmBooking({
      razorpayOrderId: "order_123",
      razorpayPaymentId: "pay_456",
      amountPaise: 250000,
      source: "verify",
    });

    expect(result.ok).toBe(true);
    expect(result.code).toBe("confirmed");
    expect(mockCreateCalendarBookingEvent).toHaveBeenCalledTimes(1);
    expect(mockRpc).toHaveBeenCalledWith("mark_calendar_synced", {
      p_booking_id: "book-uuid-123",
      p_google_event_id: "bookinga1b2c3",
    });
  });

  it("does not re-create calendar event if already_confirmed is true", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: true,
        code: "already_confirmed",
        booking_id: "book-uuid-123",
        already_confirmed: true,
      },
      error: null,
    });

    const result = await confirmBooking({
      razorpayOrderId: "order_123",
      razorpayPaymentId: "pay_456",
      amountPaise: 250000,
      source: "webhook",
    });

    expect(result.ok).toBe(true);
    expect(result.alreadyConfirmed).toBe(true);
    expect(mockCreateCalendarBookingEvent).not.toHaveBeenCalled();
  });

  it("records calendar failure in DB if calendar event insert throws", async () => {
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "confirm_booking_payment") {
        return Promise.resolve({
          data: {
            ok: true,
            code: "confirmed",
            booking_id: "book-uuid-123",
            already_confirmed: false,
          },
          error: null,
        });
      }
      if (rpcName === "mark_calendar_failed") {
        return Promise.resolve({ data: { ok: true, code: "recorded" }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: () =>
            Promise.resolve({
              data: {
                id: "book-uuid-123",
                session_name: "Individual Therapy",
                customer_name: "Aditi Sharma",
                customer_email: "aditi@example.com",
                starts_at: "2026-11-05T04:30:00.000Z",
                ends_at: "2026-11-05T05:30:00.000Z",
                timezone: "Asia/Kolkata",
                razorpay_order_id: "order_123",
              },
              error: null,
            }),
        }),
      }),
    });

    mockCreateCalendarBookingEvent.mockRejectedValue(new Error("Google API quota exceeded"));

    const result = await confirmBooking({
      razorpayOrderId: "order_123",
      razorpayPaymentId: "pay_456",
      amountPaise: 250000,
      source: "verify",
    });

    expect(result.ok).toBe(true); // Confirmation still succeeds!
    expect(mockRpc).toHaveBeenCalledWith("mark_calendar_failed", {
      p_booking_id: "book-uuid-123",
      p_error: "Google API quota exceeded",
    });
  });

  it("fetches payment from Razorpay if amountPaise is not supplied", async () => {
    mockFetchRazorpayPayment.mockResolvedValue({
      id: "pay_456",
      order_id: "order_123",
      amount: 250000,
      currency: "INR",
      status: "captured",
      captured: true,
    });

    mockRpc.mockResolvedValueOnce({
      data: {
        ok: true,
        code: "confirmed",
        booking_id: "book-uuid-123",
        already_confirmed: false,
      },
      error: null,
    });

    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: null, error: { message: "not found" } }),
        }),
      }),
    });

    await confirmBooking({
      razorpayOrderId: "order_123",
      razorpayPaymentId: "pay_456",
      source: "recovery",
    });

    expect(mockFetchRazorpayPayment).toHaveBeenCalledWith("pay_456");
    expect(mockRpc).toHaveBeenCalledWith("confirm_booking_payment", {
      p_razorpay_order_id: "order_123",
      p_razorpay_payment_id: "pay_456",
      p_amount_paise: 250000,
      p_currency: "INR",
      p_slot_free: true,
    });
  });

  describe("calendar re-check", () => {
    const row = {
      id: "b1",
      booking_status: "pending",
      starts_at: "2026-11-05T04:30:00.000Z",
      ends_at: "2026-11-05T05:30:00.000Z",
      timezone: "Asia/Kolkata",
      review_reason: "calendar is busy",
    };
    const run = (data: object, rpcData: object) => {
      const result = async () => ({ data, error: null });
      mockFrom.mockReturnValue({
        select: () => ({ eq: () => ({ maybeSingle: result, single: result }) }),
      });
      mockRpc.mockResolvedValue({ data: rpcData, error: null });
      return confirmBooking({
        razorpayOrderId: "o1",
        razorpayPaymentId: "p1",
        amountPaise: 1,
        source: "webhook",
      });
    };
    const lost = { ok: false, code: "paid_slot_lost", booking_id: "b1", already_confirmed: false };
    const slotFreeArg = () => mockRpc.mock.calls[0]![1].p_slot_free;

    it("reports a busy calendar and alerts the practitioner once", async () => {
      mockIsCalendarFree.mockResolvedValue(false);
      await run(row, { ...lost, notify: true });
      expect(slotFreeArg()).toBe(false);
      expect(mockSendAttention).toHaveBeenCalledTimes(1);
      expect(mockSendEmails).not.toHaveBeenCalled();
      expect(mockCreateCalendarBookingEvent).not.toHaveBeenCalled();

      await run(row, { ...lost, notify: false });
      expect(mockSendAttention).toHaveBeenCalledTimes(1);
    });

    it("still confirms when Google cannot be reached", async () => {
      mockIsCalendarFree.mockRejectedValue(new Error("google down"));
      mockCreateCalendarBookingEvent.mockRejectedValue(new Error("google down"));
      await run(row, { ok: true, code: "confirmed", booking_id: "b1", already_confirmed: false });
      expect(slotFreeArg()).toBe(true);
      expect(mockSendEmails).toHaveBeenCalledWith(
        expect.objectContaining({ calendarSynced: false }),
      );
    });

    it("skips the check for a confirmed booking, whose own event would look busy", async () => {
      await run(
        { ...row, booking_status: "confirmed" },
        { ok: true, code: "already_confirmed", booking_id: "b1", already_confirmed: true },
      );
      expect(mockIsCalendarFree).not.toHaveBeenCalled();
    });
  });
});
