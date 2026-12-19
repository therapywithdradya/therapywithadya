import { describe, expect, it } from "vitest";
import { bookingRules } from "@/lib/booking/booking-rules";
import {
  blockedDateIntervals,
  bookingDayLists,
  rulesFromSchedule,
  withBlockedDates,
} from "@/lib/booking/schedule";
import { DEFAULT_SITE_CONTENT, type ScheduleSettings } from "@/lib/site-content-types";

const base = (): ScheduleSettings => structuredClone(DEFAULT_SITE_CONTENT.schedule);

describe("rulesFromSchedule", () => {
  it("matches the built-in rules for the default schedule", () => {
    const rules = rulesFromSchedule(base());
    expect(rules.weeklyHours).toEqual(bookingRules.weeklyHours);
    expect(rules.minNoticeHours).toBe(bookingRules.minNoticeHours);
    expect(rules.maxAdvanceDays).toBe(bookingRules.maxAdvanceDays);
  });

  it("applies new hours, notice and booking window", () => {
    const schedule = base();
    schedule.weeklyHours["7"] = [{ start: "11:00", end: "14:00" }];
    schedule.weeklyHours["3"] = [];
    schedule.minNoticeHours = 24;
    schedule.maxAdvanceDays = 30;
    const rules = rulesFromSchedule(schedule);
    expect(rules.weeklyHours[7]).toEqual([{ start: "11:00", end: "14:00" }]);
    expect(rules.weeklyHours[3]).toEqual([]);
    expect(rules.minNoticeHours).toBe(24);
    expect(rules.maxAdvanceDays).toBe(30);
  });

  it("never changes timezone, slot grid or hold time", () => {
    const rules = rulesFromSchedule(base());
    expect(rules.timezone).toBe(bookingRules.timezone);
    expect(rules.slotIntervalMinutes).toBe(bookingRules.slotIntervalMinutes);
    expect(rules.holdMinutes).toBe(bookingRules.holdMinutes);
  });

  it("falls back to the built-in rules when the stored hours are unusable", () => {
    const schedule = base();
    schedule.weeklyHours["1"] = [{ start: "18:00", end: "10:00" }];
    expect(rulesFromSchedule(schedule)).toBe(bookingRules);
    expect(rulesFromSchedule(undefined)).toBe(bookingRules);
  });
});

describe("blockedDateIntervals", () => {
  it("covers whole India-time days, inclusive of the last day", () => {
    const [range] = blockedDateIntervals([{ from: "2026-12-24", to: "2026-12-26", note: "" }]);
    // Midnight IST is 18:30 UTC the evening before.
    expect(range!.start.toISOString()).toBe("2026-12-23T18:30:00.000Z");
    expect(range!.end.toISOString()).toBe("2026-12-26T18:30:00.000Z");
  });

  it("treats a missing end as one day and skips bad dates", () => {
    const out = blockedDateIntervals([
      { from: "2026-12-31", to: "", note: "" },
      { from: "not-a-date", to: "", note: "" },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0]!.end.getTime() - out[0]!.start.getTime()).toBe(24 * 60 * 60 * 1000);
  });

  it("adds days off to calendar busy times only inside the asked range", async () => {
    const daysOff = blockedDateIntervals([{ from: "2026-12-25", to: "2026-12-25", note: "" }]);
    const provider = withBlockedDates({ getBusyIntervals: async () => [{ start: "x", end: "y" }] }, daysOff);
    const inside = await provider.getBusyIntervals({
      start: new Date("2026-12-24T00:00:00Z"),
      end: new Date("2026-12-26T00:00:00Z"),
    });
    const outside = await provider.getBusyIntervals({
      start: new Date("2027-01-10T00:00:00Z"),
      end: new Date("2027-01-11T00:00:00Z"),
    });
    expect(inside).toHaveLength(2);
    expect(outside).toHaveLength(1);
  });
});

describe("bookingDayLists", () => {
  it("lists closed weekdays in JS numbering and every day off", () => {
    const schedule = base();
    schedule.weeklyHours["6"] = [];
    schedule.blockedDates = [{ from: "2026-12-30", to: "2027-01-01", note: "New year" }];
    const lists = bookingDayLists(schedule);
    expect(lists.closedWeekdays.sort()).toEqual([0, 6]);
    expect(lists.blockedDates).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
  });
});
