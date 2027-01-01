import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { packageNote, packageSavingPaise } from "./packages";
import { sessions } from "./session-config";
import { sanitizeSiteContent } from "@/lib/site-content-sanitize";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";

describe("session packages", () => {
  it("offers the agreed prices", () => {
    expect(sessions.map((s) => [s.slug, s.pricePaise / 100, s.packageSessions])).toEqual([
      ["individual-therapy-30", 1500, undefined],
      ["individual-therapy-60", 2000, undefined],
      ["couples-therapy", 3000, undefined],
      ["package-3-sessions-40", 4200, 3],
      ["package-3-sessions-60", 5500, 3],
    ]);
  });

  it("works out the saving against the single session of the same length", () => {
    const saving = (slug: string) => packageSavingPaise(sessions.find((s) => s.slug === slug)!, sessions);
    expect(saving("package-3-sessions-40")).toBe(30000);
    expect(saving("package-3-sessions-60")).toBe(50000);
    expect(saving("individual-therapy-60")).toBe(0);
  });

  it("claims no saving when there is nothing to compare with, or the package costs more", () => {
    const pack = { durationMinutes: 60, pricePaise: 500000, packageSessions: 3 };
    const single = { durationMinutes: 60, pricePaise: 150000 };
    expect(packageSavingPaise(pack, [pack])).toBe(0);
    expect(packageSavingPaise(pack, [pack, single])).toBe(0);
    expect(packageSavingPaise(pack, [pack, single, { ...single, pricePaise: 200000 }])).toBe(0);
  });

  it("tells the client how many sessions are still to be arranged", () => {
    expect(packageNote(3)).toContain("the other 2 sessions");
    expect(packageNote(2)).toContain("the other session with you");
  });

  it("keeps a valid package size and drops anything else when content is saved", () => {
    const save = (packageSessions: unknown) =>
      sanitizeSiteContent({
        ...DEFAULT_SITE_CONTENT,
        sessions: [{ ...DEFAULT_SITE_CONTENT.sessions[0], packageSessions }],
      }).sessions[0]!.packageSessions;
    expect(save(3)).toBe(3);
    expect(save(99)).toBe(12);
    expect(save(1)).toBeUndefined();
    expect(save(0)).toBeUndefined();
    expect(save("x")).toBeUndefined();
  });
});
