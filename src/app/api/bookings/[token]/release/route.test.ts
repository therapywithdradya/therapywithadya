import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockRpc = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdmin: () => ({ rpc: mockRpc }) }));

const mockPayments = vi.fn();
vi.mock("@/lib/razorpay/client", () => ({
  fetchRazorpayOrderPayments: (id: string) => mockPayments(id),
}));

const mockConfirm = vi.fn();
vi.mock("@/lib/booking/confirm", () => ({
  confirmBooking: (args: unknown) => mockConfirm(args),
}));

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

import { POST } from "./route";

const release = () =>
  POST(new Request("https://example.com", { method: "POST" }), {
    params: Promise.resolve({ token: "token_12345" }),
  });
const released = () => mockRpc.mock.calls.some(([name]) => name === "release_pending_booking");

describe("POST /api/bookings/[token]/release", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockAuth.mockResolvedValue({ userId: null });
    mockRpc.mockResolvedValue({
      data: { ok: true, booking: { id: "b1", razorpay_order_id: "o1" } },
      error: null,
    });
  });

  it("frees the slot when nothing was paid", async () => {
    mockPayments.mockResolvedValue([{ id: "p1", status: "failed", captured: false }]);
    expect(await (await release()).json()).toMatchObject({ released: true, paid: false });
    expect(mockRpc).toHaveBeenCalledWith("release_pending_booking", { p_booking_id: "b1" });
  });

  it("confirms instead of releasing when the payment was captured", async () => {
    mockPayments.mockResolvedValue([{ id: "p1", status: "captured", captured: true, amount: 5 }]);
    expect(await (await release()).json()).toMatchObject({ released: false, paid: true });
    expect(mockConfirm).toHaveBeenCalledTimes(1);
    expect(released()).toBe(false);
  });

  it("keeps the slot while a payment is authorized but not captured", async () => {
    mockPayments.mockResolvedValue([{ id: "p1", status: "authorized", captured: false }]);
    expect(await (await release()).json()).toMatchObject({ paid: true });
    expect(released()).toBe(false);
  });

  it.each([
    [null, 401],
    ["user_2", 404],
  ])("does not release an owned booking for %j", async (userId, status) => {
    mockAuth.mockResolvedValue({ userId });
    mockRpc.mockResolvedValue({
      data: { ok: true, booking: { id: "b1", razorpay_order_id: "o1", owner_user_id: "user_1" } },
      error: null,
    });
    expect((await release()).status).toBe(status);
    expect(released()).toBe(false);
    expect(mockPayments).not.toHaveBeenCalled();
  });

  it("returns 404 for an unknown token", async () => {
    mockRpc.mockResolvedValue({ data: { ok: false, code: "not_found" }, error: null });
    expect((await release()).status).toBe(404);
  });
});
