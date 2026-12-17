import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockAuth = vi.fn();
vi.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const mockProfile = vi.fn();
const mockMark = vi.fn();
vi.mock("@/lib/profile", () => ({
  getOrCreateProfile: (id: string) => mockProfile(id),
  markIntakeComplete: (profile: unknown) => mockMark(profile),
}));

import { POST } from "./route";

describe("POST /api/intake/complete", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mockAuth.mockResolvedValue({ userId: "user_1" });
    mockProfile.mockResolvedValue({ id: "profile-1", intake_completed_at: null });
    mockMark.mockResolvedValue(undefined);
  });

  it("returns 401 without a login and saves nothing", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    expect((await POST()).status).toBe(401);
    expect(mockProfile).not.toHaveBeenCalled();
    expect(mockMark).not.toHaveBeenCalled();
  });

  it("marks the logged-in user's own profile", async () => {
    const res = await POST();
    expect(res.status).toBe(200);
    expect(mockProfile).toHaveBeenCalledWith("user_1");
    expect(mockMark).toHaveBeenCalledWith({ id: "profile-1", intake_completed_at: null });
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("returns 503 when saving fails", async () => {
    mockMark.mockRejectedValue(new Error("down"));
    expect((await POST()).status).toBe(503);
  });
});
