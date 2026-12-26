import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockRpc = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    rpc: mockRpc,
  }),
}));

const mockCheckRateLimit = vi.fn();
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: (args: unknown) => mockCheckRateLimit(args),
  getClientIp: () => "127.0.0.1",
}));

const mockCreateRazorpayOrder = vi.fn();
vi.mock("@/lib/razorpay/client", () => ({
  createRazorpayOrder: (args: unknown) => mockCreateRazorpayOrder(args),
}));

const mockCheckRequestedSlot = vi.fn();
vi.mock("@/lib/availability/requested-slot", () => ({
  checkRequestedSlot: (...args: unknown[]) => mockCheckRequestedSlot(...args),
}));

const mockBookingOpen = vi.fn();
vi.mock("@/lib/env.server", () => ({
  isOnlineBookingOpen: () => mockBookingOpen(),
  getRateLimitEnv: () => ({
    bookingLimit: 8,
    bookingWindowSeconds: 600,
  }),
  getRazorpayEnv: () => ({
    RAZORPAY_KEY_ID: "rzp_test_key_123",
  }),
}));

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const mockProfile = vi.fn();
const mockSaveContact = vi.fn();
vi.mock("@/lib/profile", () => ({
  getOrCreateProfile: (id: string) => mockProfile(id),
  saveContactDetails: (...args: unknown[]) => mockSaveContact(...args),
}));

const mockIntakeConfig = vi.fn();
vi.mock("@/lib/intake", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/intake")>()),
  getIntakeFormConfig: () => mockIntakeConfig(),
}));

import { POST } from "./route";

describe("POST /api/bookings", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockBookingOpen.mockReturnValue(true);
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockProfile.mockResolvedValue({ id: "profile-1" });
    mockIntakeConfig.mockReturnValue(null);
    mockCheckRequestedSlot.mockResolvedValue({ ok: true });
    mockCheckRateLimit.mockResolvedValue({
      allowed: true,
      remaining: 7,
      retry_after_seconds: 0,
    });
  });

  const validPayload = {
    sessionSlug: "session-a-60",
    startAt: "2026-11-05T04:30:00.000Z",
    customerName: "Priyanshu Verma",
    customerEmail: "priyanshu@example.com",
    customerPhone: "+919876543210",
  };

  const send = (body: unknown) =>
    POST(
      new Request("https://example.com/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    );

  it("refuses every booking while online booking is closed", async () => {
    mockBookingOpen.mockReturnValue(false);
    const res = await send(validPayload);
    expect(res.status).toBe(503);
    expect((await res.json()).error).toBe("booking_closed");
    expect(mockRpc).not.toHaveBeenCalled();
    expect(mockCreateRazorpayOrder).not.toHaveBeenCalled();
  });

  it("returns 401 without a login and touches nothing", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    expect((await send(validPayload)).status).toBe(401);
    expect(mockRpc).not.toHaveBeenCalled();
    expect(mockProfile).not.toHaveBeenCalled();
    expect(mockCreateRazorpayOrder).not.toHaveBeenCalled();
  });

  it("links the booking to the session user and ignores IDs in the request", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "slot_taken" }, error: null });
    await send({ ...validPayload, userId: "user_2", profileId: "profile-2", p_profile_id: "profile-2" });
    expect(mockProfile).toHaveBeenCalledWith("user_1");
    expect(mockRpc).toHaveBeenCalledWith(
      "create_pending_booking",
      expect.objectContaining({ p_profile_id: "profile-1" }),
    );
    // No booking was made, so the saved contact details stay as they were
    expect(mockSaveContact).not.toHaveBeenCalled();
  });

  it("refuses new clients who have not done the intake form", async () => {
    mockIntakeConfig.mockReturnValue({ formId: "f", nameEntry: "1", emailEntry: "2" });
    mockProfile.mockResolvedValue({ id: "profile-1", intake_completed_at: null });
    const res = await send(validPayload);
    expect(res.status).toBe(403);
    expect((await res.json()).error).toBe("intake_required");
    expect(mockRpc).not.toHaveBeenCalled();
    expect(mockCreateRazorpayOrder).not.toHaveBeenCalled();
  });

  it("lets returning clients book", async () => {
    mockIntakeConfig.mockReturnValue({ formId: "f", nameEntry: "1", emailEntry: "2" });
    mockProfile.mockResolvedValue({ id: "profile-1", intake_completed_at: "2026-12-01T00:00:00Z" });
    mockRpc.mockResolvedValue({ data: { ok: false, code: "slot_taken" }, error: null });
    await send(validPayload);
    expect(mockRpc).toHaveBeenCalledWith("create_pending_booking", expect.anything());
  });

  it("does not hold a slot when the profile cannot be loaded", async () => {
    mockProfile.mockRejectedValue(new Error("down"));
    expect((await send(validPayload)).status).toBe(503);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("creates a pending hold and Razorpay order on valid request", async () => {
    mockRpc.mockImplementation((rpcName: string) => {
      if (rpcName === "create_pending_booking") {
        return Promise.resolve({
          data: {
            ok: true,
            booking: {
              id: "book-uuid-999",
              session_name: "Individual Therapy (60 min)",
              start_at: "2026-11-05T04:30:00.000Z",
              end_at: "2026-11-05T05:30:00.000Z",
              price_paise: 200000,
              currency: "INR",
              hold_expires_at: "2026-11-05T04:45:00.000Z",
            },
          },
          error: null,
        });
      }
      if (rpcName === "attach_razorpay_order") {
        return Promise.resolve({ data: { ok: true, code: "attached" }, error: null });
      }
      return Promise.resolve({ data: null, error: null });
    });

    mockCreateRazorpayOrder.mockResolvedValue({
      id: "order_rzp_12345",
      amount: 200000,
      currency: "INR",
    });

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);

    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.bookingId).toBe("book-uuid-999");
    expect(body.orderId).toBe("order_rzp_12345");
    expect(body.amountPaise).toBe(200000);
    expect(body.currency).toBe("INR");
    expect(body.keyId).toBe("rzp_test_key_123");
    expect(typeof body.publicToken).toBe("string");
    expect(body.publicToken.length).toBeGreaterThan(20);

    expect(mockSaveContact).toHaveBeenCalledWith(
      { id: "profile-1" },
      { name: "Priyanshu Verma", email: "priyanshu@example.com", phone: "+919876543210" },
    );

    expect(mockCreateRazorpayOrder).toHaveBeenCalledWith({
      amountPaise: 200000,
      currency: "INR",
      receipt: "book-uuid-999",
      notes: {
        booking_id: "book-uuid-999",
        session_slug: "individual-therapy-60",
      },
    });
  });

  it("rejects requests containing prohibited clinical fields", async () => {
    const prohibitedPayload = {
      ...validPayload,
      diagnosis: "Generalized Anxiety Disorder",
    };

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prohibitedPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const body = await res.json();
    expect(body.error).toBe("prohibited_clinical_data");
  });

  it("returns 409 slot_taken when database reports concurrency collision", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: false,
        code: "slot_taken",
      },
      error: null,
    });

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(409);

    const body = await res.json();
    expect(body.error).toBe("slot_taken");
    expect(body.message).toContain("That time was just taken");
  });

  it("returns 429 when rate limit is exceeded", async () => {
    mockCheckRateLimit.mockResolvedValueOnce({
      allowed: false,
      remaining: 0,
      retry_after_seconds: 300,
    });

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("300");

    const body = await res.json();
    expect(body.error).toBe("rate_limited");
  });

  it("returns 400 for unknown session slug", async () => {
    const invalidSessionPayload = {
      ...validPayload,
      sessionSlug: "invalid-session-999",
    };

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidSessionPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const body = await res.json();
    expect(body.error).toBe("invalid_session");
  });

  it("returns 502 when Razorpay order creation fails", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        ok: true,
        booking: {
          id: "book-uuid-999",
          price_paise: 150000,
          hold_expires_at: "2026-11-05T04:45:00.000Z",
        },
      },
      error: null,
    });

    mockCreateRazorpayOrder.mockRejectedValueOnce(new Error("Gateway connection refused"));

    const req = new Request("https://example.com/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validPayload),
    });

    const res = await POST(req);
    expect(res.status).toBe(502);

    const body = await res.json();
    expect(body.error).toBe("payment_gateway_error");
    expect(body.message).not.toContain("Gateway connection refused");
    expect(mockRpc).toHaveBeenCalledWith("release_pending_booking", {
      p_booking_id: "book-uuid-999",
    });
  });

  const post = (payload: object) =>
    POST(
      new Request("https://example.com/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    );

  it("returns 409 and holds nothing when the calendar is busy", async () => {
    mockCheckRequestedSlot.mockResolvedValue({ ok: false, reason: "conflict" });
    const res = await post(validPayload);
    expect(res.status).toBe(409);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns 503 and holds nothing when the calendar cannot be checked", async () => {
    mockCheckRequestedSlot.mockRejectedValue(new Error("google down"));
    const res = await post(validPayload);
    expect(res.status).toBe(503);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("never stores a note, even if a client sends one", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "slot_taken" }, error: null });
    await post({ ...validPayload, customerNote: "private" });
    expect(mockRpc.mock.calls[0]![1]).toMatchObject({ p_customer_note: null });
  });

  it("releases the hold when the order cannot be attached", async () => {
    mockRpc.mockImplementation((name: string) =>
      Promise.resolve({
        data:
          name === "create_pending_booking"
            ? { ok: true, booking: { id: "b1", hold_expires_at: "2026-11-05T04:45:00.000Z" } }
            : { ok: false, code: "hold_expired" },
        error: null,
      }),
    );
    mockCreateRazorpayOrder.mockResolvedValue({ id: "order_1" });
    expect((await post(validPayload)).status).toBe(500);
    expect(mockRpc).toHaveBeenCalledWith("release_pending_booking", { p_booking_id: "b1" });
  });
});
