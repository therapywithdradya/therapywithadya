import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { isOnlineBookingOpen } from "./env.server";

describe("isOnlineBookingOpen", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each([
    [undefined, false],
    ["", false],
    ["false", false],
    ["1", false],
    ["true", true],
    [" true ", true],
  ])("%j -> %s", (value, expected) => {
    vi.stubEnv("ONLINE_BOOKING_OPEN", value);
    expect(isOnlineBookingOpen()).toBe(expected);
  });
});
