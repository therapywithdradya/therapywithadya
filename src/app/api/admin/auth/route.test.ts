import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockSetCookie = vi.fn();
vi.mock("next/headers", () => ({ cookies: async () => ({ set: mockSetCookie }) }));

const mockRateLimit = vi.fn();
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: () => mockRateLimit(),
  getClientIp: () => "127.0.0.1",
}));

import { POST } from "./route";

const login = (password: unknown) =>
  POST(new Request("https://example.com", { method: "POST", body: JSON.stringify({ password }) }));

describe("POST /api/admin/auth", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.unstubAllEnvs();
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key");
    vi.stubEnv("ADMIN_PASSWORD", "a-private-password");
    mockRateLimit.mockResolvedValue({ allowed: true, remaining: 9, retry_after_seconds: 0 });
  });

  it("logs in with the right password", async () => {
    expect((await login("a-private-password")).status).toBe(200);
    expect(mockSetCookie).toHaveBeenCalledTimes(1);
  });

  it.each(["wrong", "", null, { $ne: null }])("rejects %j", async (password) => {
    expect((await login(password)).status).toBe(401);
    expect(mockSetCookie).not.toHaveBeenCalled();
  });

  it("refuses the published password even if the server is set to it", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "adya_admin_2026");
    expect((await login("adya_admin_2026")).status).toBe(503);
    expect(mockSetCookie).not.toHaveBeenCalled();
  });

  it("blocks the right password after too many attempts", async () => {
    mockRateLimit.mockResolvedValue({ allowed: false, remaining: 0, retry_after_seconds: 60 });
    expect((await login("a-private-password")).status).toBe(429);
    expect(mockSetCookie).not.toHaveBeenCalled();
  });
});
