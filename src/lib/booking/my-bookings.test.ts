import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockOrder = vi.fn();
const mockOr = vi.fn<(filter: string) => unknown>(() => ({ order: mockOrder }));
const mockEq = vi.fn<(column: string, value: string) => unknown>(() => ({ or: mockOr }));
const mockSelect = vi.fn<(columns: string) => unknown>(() => ({ eq: mockEq }));
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({ from: () => ({ select: mockSelect }) }),
}));

import { getMyBookings, getMyBookingStatus, splitBookings, type MyBooking } from "./my-bookings";

const booking = (id: string, values: Partial<MyBooking> = {}): MyBooking => ({
  id,
  session_name: "Individual Therapy (60 min)",
  starts_at: "2026-12-20T10:00:00+00:00",
  ends_at: "2026-12-20T11:00:00+00:00",
  duration_minutes: 60,
  amount_paise: 200000,
  booking_status: "confirmed",
  payment_status: "paid",
  cancel_reason: null,
  ...values,
});

describe("getMyBookingStatus", () => {
  it.each<[string, Partial<MyBooking>, string]>([
    ["paid and booked", {}, "confirmed"],
    ["paid but the slot was lost", { booking_status: "failed", payment_status: "refund_pending" }, "attention"],
    ["flagged payment on an expired hold", { booking_status: "cancelled", payment_status: "unpaid", cancel_reason: "hold_expired" }, "attention"],
    ["cancelled by the practice", { booking_status: "cancelled", cancel_reason: "operator" }, "cancelled"],
    ["cancelled for the client, refund due", { booking_status: "cancelled", payment_status: "refund_pending", cancel_reason: "customer_request" }, "cancelled"],
    ["refunded", { booking_status: "failed", payment_status: "refunded" }, "refunded"],
  ])("%s", (_name, values, expected) => {
    expect(getMyBookingStatus(booking("b", values))).toBe(expected);
  });
});

describe("splitBookings", () => {
  const at = (day: string) => ({
    starts_at: `2026-12-${day}T10:00:00+00:00`,
    ends_at: `2026-12-${day}T11:00:00+00:00`,
  });
  const ids = (list: MyBooking[]) => list.map((b) => b.id);

  it("sorts upcoming soonest first and past latest first", () => {
    const { upcoming, past } = splitBookings(
      [booking("22", at("22")), booking("10", at("10")), booking("20", at("20")), booking("12", at("12"))],
      Date.parse("2026-12-16T00:00:00Z"),
    );
    expect(ids(upcoming)).toEqual(["20", "22"]);
    expect(ids(past)).toEqual(["12", "10"]);
  });

  it("keeps a session that is in progress under upcoming until it ends", () => {
    const list = [booking("now", at("20"))];
    expect(ids(splitBookings(list, Date.parse("2026-12-20T10:59:00Z")).upcoming)).toEqual(["now"]);
    expect(ids(splitBookings(list, Date.parse("2026-12-20T11:00:00Z")).past)).toEqual(["now"]);
  });

  it("never lists a cancelled future session as upcoming", () => {
    const { upcoming, past } = splitBookings(
      [booking("c", { ...at("22"), booking_status: "cancelled", cancel_reason: "operator" })],
      Date.parse("2026-12-16T00:00:00Z"),
    );
    expect(upcoming).toEqual([]);
    expect(ids(past)).toEqual(["c"]);
  });
});

describe("getMyBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOrder.mockResolvedValue({ data: [booking("b")], error: null });
  });

  it("reads only that client's paid or flagged bookings", async () => {
    expect(await getMyBookings("profile-1")).toHaveLength(1);
    expect(mockEq).toHaveBeenCalledExactlyOnceWith("profile_id", "profile-1");
    expect(mockOr).toHaveBeenCalledWith(
      "payment_status.in.(paid,refund_pending,refunded),needs_manual_review.is.true",
    );
  });

  it("does not read notes, tokens or internal review text", async () => {
    await getMyBookings("profile-1");
    expect(mockSelect.mock.calls[0]![0]).not.toMatch(/note|token|review|\*/);
  });

  it("fails instead of showing an empty list when the database is down", async () => {
    mockOrder.mockResolvedValue({ data: null, error: { message: "down" } });
    await expect(getMyBookings("profile-1")).rejects.toThrow();
  });
});
