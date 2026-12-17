import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockCurrentUser = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ currentUser: () => mockCurrentUser() }));

const mockFind = vi.fn();
const mockUpsert = vi.fn();
const mockUpdate = vi.fn();
const mockUpdateIs = vi.fn();
vi.mock("@/lib/supabase/admin", () => ({
  getSupabaseAdmin: () => ({
    from: () => ({
      select: () => ({ eq: (_column: string, id: string) => ({ maybeSingle: () => mockFind(id) }) }),
      upsert: (...args: unknown[]) => ({
        select: () => ({ single: () => mockUpsert(...args) }),
      }),
      update: (values: unknown) => ({
        eq: (column: string, id: string) =>
          Object.assign(Promise.resolve(mockUpdate(values, column, id)), {
            is: (isColumn: string, isValue: unknown) =>
              mockUpdateIs(values, id, isColumn, isValue),
          }),
      }),
    }),
  }),
}));

import type { ProfileRow } from "@/types/database";
import { getOrCreateProfile, markIntakeComplete, saveContactDetails } from "./profile";

const profile = { id: "p1", clerk_user_id: "user_1" };
const none = { data: null, error: null };

describe("getOrCreateProfile", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockUpsert.mockResolvedValue({ data: profile, error: null });
    mockCurrentUser.mockResolvedValue({
      id: "user_1",
      fullName: "Aditi Sharma",
      primaryEmailAddress: { emailAddress: "Aditi@Example.com" },
    });
  });

  it("returns an existing profile without calling Clerk", async () => {
    mockFind.mockResolvedValue({ data: profile, error: null });
    expect(await getOrCreateProfile("user_1")).toEqual(profile);
    expect(mockCurrentUser).not.toHaveBeenCalled();
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("creates the profile once on the first request", async () => {
    // Next.js repeats the first answer for the whole page load
    mockFind.mockResolvedValue(none);
    expect(await getOrCreateProfile("user_1")).toEqual(profile);
    expect(mockUpsert).toHaveBeenCalledWith(
      { clerk_user_id: "user_1", name: "Aditi Sharma", email: "aditi@example.com" },
      { onConflict: "clerk_user_id" },
    );
  });

  it("fails when the session user does not match", async () => {
    mockFind.mockResolvedValue(none);
    mockCurrentUser.mockResolvedValue({ id: "user_2" });
    await expect(getOrCreateProfile("user_1")).rejects.toThrow();
    expect(mockUpsert).not.toHaveBeenCalled();
  });

  it("fails when the database is unavailable", async () => {
    mockFind.mockResolvedValue({ data: null, error: { message: "down" } });
    await expect(getOrCreateProfile("user_1")).rejects.toThrow();
  });
});

describe("saveContactDetails", () => {
  const saved = {
    id: "p1",
    name: "Aditi Sharma",
    email: "aditi@example.com",
    phone: "+91 98765 43210",
  } as ProfileRow;
  const details = { name: "Aditi Sharma", email: "Aditi@Example.com", phone: "+91 98765 43210" };

  beforeEach(() => {
    vi.resetAllMocks();
    mockUpdate.mockResolvedValue({ error: null });
  });

  it("saves edited details to that profile only, with a lower-case email", async () => {
    await saveContactDetails({ ...saved, phone: null }, details);
    expect(mockUpdate).toHaveBeenCalledTimes(1);
    expect(mockUpdate).toHaveBeenCalledWith(
      { name: "Aditi Sharma", email: "aditi@example.com", phone: "+91 98765 43210" },
      "id",
      "p1",
    );
  });

  it("writes nothing when the details are unchanged", async () => {
    await saveContactDetails(saved, details);
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("does not throw when saving fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mockUpdate.mockResolvedValue({ error: { message: "down" } });
    await expect(saveContactDetails(saved, { ...details, name: "A" })).resolves.toBeUndefined();
    mockUpdate.mockRejectedValue(new Error("network"));
    await expect(saveContactDetails(saved, { ...details, name: "A" })).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledTimes(2);
    log.mockRestore();
  });
});

describe("markIntakeComplete", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockUpdateIs.mockResolvedValue({ error: null });
  });

  it("stores only the time, and only if it is not set yet", async () => {
    await markIntakeComplete({ id: "p1", intake_completed_at: null } as ProfileRow);
    expect(mockUpdateIs).toHaveBeenCalledTimes(1);
    const [values, id, column, value] = mockUpdateIs.mock.calls[0]!;
    expect(Object.keys(values as object)).toEqual(["intake_completed_at"]);
    expect(id).toBe("p1");
    expect([column, value]).toEqual(["intake_completed_at", null]);
  });

  it("does nothing for a returning client", async () => {
    await markIntakeComplete({ id: "p1", intake_completed_at: "2026-12-01T00:00:00Z" } as ProfileRow);
    expect(mockUpdateIs).not.toHaveBeenCalled();
  });

  it("throws when the database fails, so the client can retry", async () => {
    mockUpdateIs.mockResolvedValue({ error: { message: "down" } });
    await expect(
      markIntakeComplete({ id: "p1", intake_completed_at: null } as ProfileRow),
    ).rejects.toThrow("Could not save the intake step.");
  });
});
