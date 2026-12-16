import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));

import {
  createSignedToken,
  isAdminConfigured,
  verifyAdminPassword,
  verifySignedToken,
} from "./auth";

describe("Admin authentication", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-key");
    vi.stubEnv("ADMIN_PASSWORD", "a-private-password");
  });

  it("accepts a token it signed", () => {
    expect(verifySignedToken(createSignedToken())).toBe(true);
  });

  it("rejects a tampered token", () => {
    const [payload] = createSignedToken().split(".");
    expect(verifySignedToken(`${payload}.deadbeef`)).toBe(false);
  });

  it("rejects malformed tokens", () => {
    expect(verifySignedToken("")).toBe(false);
    expect(verifySignedToken("invalid_token")).toBe(false);
    expect(verifySignedToken("not.a.valid.token")).toBe(false);
  });

  it("checks the password", () => {
    expect(verifyAdminPassword("a-private-password")).toBe(true);
    expect(verifyAdminPassword("wrong")).toBe(false);
  });

  it.each(["", "adya_admin_2026"])("turns login off when the password is %j", (value) => {
    const token = createSignedToken();
    vi.stubEnv("ADMIN_PASSWORD", value);
    expect(isAdminConfigured()).toBe(false);
    expect(verifyAdminPassword(value)).toBe(false);
    expect(verifySignedToken(token)).toBe(false);
  });

  it("signs out existing sessions when the password changes", () => {
    const token = createSignedToken();
    vi.stubEnv("ADMIN_PASSWORD", "another-password");
    expect(verifySignedToken(token)).toBe(false);
  });
});
