import { describe, expect, it } from "vitest";
import { sanitizeSiteContent, SiteContentInputError } from "@/lib/site-content-sanitize";
import {
  DEFAULT_SITE_CONTENT,
  HOME_SECTION_KEYS,
  NAV_HREFS,
  mergeSiteContent,
  normalizeSiteContent,
} from "@/lib/site-content-types";

const copy = () => structuredClone(DEFAULT_SITE_CONTENT);

describe("sanitizeSiteContent", () => {
  it("accepts the defaults unchanged", () => {
    expect(sanitizeSiteContent(copy())).toEqual(normalizeSiteContent(copy()));
  });

  it.each([null, undefined, "text", [1, 2]])("rejects %j", (input) => {
    expect(() => sanitizeSiteContent(input)).toThrow(SiteContentInputError);
  });

  it("clamps session numbers and cleans slugs", () => {
    const c = copy();
    c.sessions[0] = { ...c.sessions[0]!, slug: " My Session! ", durationMinutes: 999, bufferMinutes: -5, pricePaise: 3 };
    const out = sanitizeSiteContent(c);
    expect(out.sessions[0]).toMatchObject({ slug: "my-session", durationMinutes: 240, bufferMinutes: 0, pricePaise: 100 });
  });

  it("refuses two sessions with the same slug", () => {
    const c = copy();
    c.sessions[1] = { ...c.sessions[1]!, slug: c.sessions[0]!.slug };
    expect(() => sanitizeSiteContent(c)).toThrow(/same web address/);
  });

  it("refuses hiding every session", () => {
    const c = copy();
    c.sessions = c.sessions.map((s) => ({ ...s, visible: false }));
    expect(() => sanitizeSiteContent(c)).toThrow(/at least one/i);
  });

  it("keeps a hidden session hidden", () => {
    const c = copy();
    c.sessions[1] = { ...c.sessions[1]!, visible: false };
    expect(sanitizeSiteContent(c).sessions[1]!.visible).toBe(false);
  });

  it("drops an unknown card colour", () => {
    const c = copy() as unknown as { services: { tone?: string }[] };
    c.services[0]!.tone = "neon";
    expect(sanitizeSiteContent(c).services[0]!.tone).toBeUndefined();
  });
});

describe("normalizeSiteContent", () => {
  it("fills in content saved before the new settings existed", () => {
    const old = copy() as Partial<typeof DEFAULT_SITE_CONTENT>;
    delete old.layout;
    delete old.nav;
    delete old.schedule;
    delete old.seo;
    const out = normalizeSiteContent(mergeSiteContent(DEFAULT_SITE_CONTENT, old));
    expect(out.layout.home.map((s) => s.key)).toEqual([...HOME_SECTION_KEYS]);
    expect(out.nav.map((n) => n.href)).toEqual([...NAV_HREFS]);
    expect(out.schedule).toEqual(DEFAULT_SITE_CONTENT.schedule);
    expect(out.seo).toEqual(DEFAULT_SITE_CONTENT.seo);
  });

  it("keeps the saved order, drops unknown and repeated sections, and adds missing ones", () => {
    const c = copy();
    c.layout.home = [
      { key: "contact", visible: false },
      { key: "contact", visible: true },
      { key: "bogus" as never, visible: true },
      { key: "about", visible: true },
    ];
    const out = normalizeSiteContent(c).layout.home;
    expect(out[0]).toEqual({ key: "contact", visible: false });
    expect(out[1]).toEqual({ key: "about", visible: true });
    expect(out).toHaveLength(HOME_SECTION_KEYS.length);
  });

  it("restores a blank menu label and ignores unknown links", () => {
    const c = copy();
    c.nav = [{ href: "/reviews", label: "  ", visible: false }, { href: "/admin" as never, label: "Admin", visible: true }];
    const out = normalizeSiteContent(c).nav;
    expect(out[0]).toEqual({ href: "/reviews", label: "Reviews", visible: false });
    expect(out.some((n) => (n.href as string) === "/admin")).toBe(false);
    expect(out).toHaveLength(NAV_HREFS.length);
  });

  it("drops bad hours and dates and keeps numbers in range", () => {
    const c = copy();
    c.schedule.weeklyHours["1"] = [{ start: "25:00", end: "26:00" }, { start: "09:00", end: "12:00" }];
    c.schedule.minNoticeHours = -4;
    c.schedule.maxAdvanceDays = 9999;
    c.schedule.blockedDates = [{ from: "2026-12-25", to: "2026-12-20", note: "x" }, { from: "nope", to: "", note: "" }];
    const out = normalizeSiteContent(c).schedule;
    expect(out.weeklyHours["1"]).toEqual([{ start: "09:00", end: "12:00" }]);
    expect(out.minNoticeHours).toBe(0);
    expect(out.maxAdvanceDays).toBe(365);
    expect(out.blockedDates).toEqual([{ from: "2026-12-25", to: "2026-12-25", note: "x" }]);
  });
});
