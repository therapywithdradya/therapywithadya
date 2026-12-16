import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockVerifyWebhookSignature = vi.fn();
vi.mock("@/lib/razorpay/verify", () => ({
  verifyWebhookSignature: (body: string, sig: string) =>
    mockVerifyWebhookSignature(body, sig),
}));

const mockConfirmBooking = vi.fn();
vi.mock("@/lib/booking/confirm", () => ({
  confirmBooking: (args: unknown) => mockConfirmBooking(args),
}));

const mockRpc = vi.fn();
const mockExistingEvent = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    rpc: mockRpc,
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mockExistingEvent }) }),
    }),
  }),
}));

const mockFetchRazorpayOrderPayments = vi.fn();
vi.mock("@/lib/razorpay/client", () => ({
  fetchRazorpayOrderPayments: (orderId: string) =>
    mockFetchRazorpayOrderPayments(orderId),
}));

import { POST } from "./route";

describe("POST /api/webhooks/razorpay", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Same top-level keys as Razorpay's real payload: there is no event id in the body.
  const capturedEvent = {
    entity: "event",
    account_id: "acc_1",
    contains: ["payment"],
    created_at: 1760000000,
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_xyz",
          order_id: "order_abc",
          amount: 250000,
          currency: "INR",
        },
      },
    },
  };

  it("processes payment.captured event successfully", async () => {
    mockVerifyWebhookSignature.mockReturnValue(true);
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "record_razorpay_event") {
        return Promise.resolve({ data: true, error: null }); // newly inserted
      }
      if (rpcName === "mark_razorpay_event_processed") {
        return Promise.resolve({ data: true, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    mockConfirmBooking.mockResolvedValue({
      ok: true,
      code: "confirmed",
      bookingId: "book-1",
      alreadyConfirmed: false,
    });

    const rawPayload = JSON.stringify(capturedEvent);
    const req = new Request("https://example.com/api/webhooks/razorpay", {
      method: "POST",
      headers: {
        "x-razorpay-signature": "valid_signature",
        "x-razorpay-event-id": "evt_12345",
        "Content-Type": "application/json",
      },
      body: rawPayload,
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.status).toBe("processed");
    expect(mockConfirmBooking).toHaveBeenCalledWith({
      razorpayOrderId: "order_abc",
      razorpayPaymentId: "pay_xyz",
      amountPaise: 250000,
      source: "webhook",
    });
  });

  it("short-circuits processed duplicates with 200 duplicate_ignored", async () => {
    mockExistingEvent.mockResolvedValue({
      data: { processed_at: "2026-11-05T04:30:00Z" },
      error: null,
    });
    mockVerifyWebhookSignature.mockReturnValue(true);
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "record_razorpay_event") {
        return Promise.resolve({ data: false, error: null }); // already exists!
      }
      return Promise.resolve({ data: null, error: null });
    });

    const rawPayload = JSON.stringify(capturedEvent);
    const req = new Request("https://example.com/api/webhooks/razorpay", {
      method: "POST",
      headers: {
        "x-razorpay-signature": "valid_signature",
        "x-razorpay-event-id": "evt_12345",
      },
      body: rawPayload,
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.status).toBe("duplicate_ignored");
    expect(mockConfirmBooking).not.toHaveBeenCalled();
  });

  it("rejects invalid signature with 400", async () => {
    mockVerifyWebhookSignature.mockReturnValue(false);

    const req = new Request("https://example.com/api/webhooks/razorpay", {
      method: "POST",
      headers: {
        "x-razorpay-signature": "bad_signature",
      },
      body: JSON.stringify(capturedEvent),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const body = await res.json();
    expect(body.error).toBe("invalid_signature");
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("frees the slot on payment.failed", async () => {
    mockVerifyWebhookSignature.mockReturnValue(true);
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "record_razorpay_event") {
        return Promise.resolve({ data: true, error: null });
      }
      if (rpcName === "release_pending_booking") {
        return Promise.resolve({ data: { ok: true, code: "released" }, error: null });
      }
      if (rpcName === "mark_razorpay_event_processed") {
        return Promise.resolve({ data: true, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    const failedEvent = {
      entity: "event",
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: "pay_failed_1",
            order_id: "order_abc",
          },
        },
      },
    };

    const req = new Request("https://example.com/api/webhooks/razorpay", {
      method: "POST",
      headers: {
        "x-razorpay-signature": "valid_signature",
        "x-razorpay-event-id": "evt_12345",
      },
      body: JSON.stringify(failedEvent),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(mockRpc).toHaveBeenCalledWith("release_pending_booking", {
      p_razorpay_order_id: "order_abc",
    });
  });

  it("runs again when an earlier attempt was recorded but never finished", async () => {
    mockVerifyWebhookSignature.mockReturnValue(true);
    mockRpc.mockResolvedValue({ data: false, error: null });
    mockExistingEvent.mockResolvedValue({ data: { processed_at: null }, error: null });
    mockConfirmBooking.mockResolvedValue({ ok: true, code: "confirmed" });

    const res = await POST(
      new Request("https://example.com/api/webhooks/razorpay", {
        method: "POST",
        headers: { "x-razorpay-signature": "s", "x-razorpay-event-id": "evt_12345" },
        body: JSON.stringify(capturedEvent),
      }),
    );
    expect((await res.json()).status).toBe("processed");
    expect(mockConfirmBooking).toHaveBeenCalledTimes(1);
  });

  it("rejects an event without the event id header", async () => {
    mockVerifyWebhookSignature.mockReturnValue(true);
    const res = await POST(
      new Request("https://example.com/api/webhooks/razorpay", {
        method: "POST",
        headers: { "x-razorpay-signature": "s" },
        body: JSON.stringify(capturedEvent),
      }),
    );
    expect(res.status).toBe(400);
    expect(mockConfirmBooking).not.toHaveBeenCalled();
  });
});
