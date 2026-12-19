import { DateTime } from "luxon";
import type { Interval, BusyProvider } from "@/lib/availability/types";
import {
  bookingRules as defaultRules,
  validateRules,
  type BookingRules,
  type TimeWindow,
} from "@/lib/booking/booking-rules";
import type { BlockedDateRange, ScheduleSettings } from "@/lib/site-content-types";

/**
 * Booking rules with the admin's schedule (weekly hours, notice, how far ahead) laid
 * over the defaults. Timezone, slot grid and hold time never change here: the hold is
 * tied to the database function. If the stored schedule is unusable, the defaults are
 * used, so a bad edit can never take booking offline.
 */
export function rulesFromSchedule(schedule: ScheduleSettings | undefined): BookingRules {
  if (!schedule) return defaultRules;
  try {
    const weeklyHours: Record<number, TimeWindow[]> = {};
    for (let day = 1; day <= 7; day++) {
      const windows = schedule.weeklyHours?.[String(day) as keyof ScheduleSettings["weeklyHours"]];
      weeklyHours[day] = Array.isArray(windows)
        ? windows.map((w) => ({ start: w.start, end: w.end }))
        : (defaultRules.weeklyHours[day] ?? []);
    }
    const rules: BookingRules = {
      ...defaultRules,
      weeklyHours,
      minNoticeHours: Number.isInteger(schedule.minNoticeHours)
        ? schedule.minNoticeHours
        : defaultRules.minNoticeHours,
      maxAdvanceDays: Number.isInteger(schedule.maxAdvanceDays)
        ? schedule.maxAdvanceDays
        : defaultRules.maxAdvanceDays,
    };
    validateRules(rules);
    return rules;
  } catch {
    return defaultRules;
  }
}

/** Whole days off, from midnight at the start of `from` to midnight after `to`, in the practice timezone. */
export function blockedDateIntervals(
  blocked: BlockedDateRange[] | undefined,
  timezone: string = defaultRules.timezone,
): Interval[] {
  const out: Interval[] = [];
  for (const range of blocked ?? []) {
    const start = DateTime.fromISO(range.from, { zone: timezone }).startOf("day");
    const last = DateTime.fromISO(range.to || range.from, { zone: timezone }).startOf("day");
    if (!start.isValid || !last.isValid || last < start) continue;
    out.push({ start: start.toJSDate(), end: last.plus({ days: 1 }).toJSDate() });
  }
  return out;
}

/** Adds days off to a calendar busy provider, so the slot engine treats them as busy. */
export function withBlockedDates(provider: BusyProvider, blocked: Interval[]): BusyProvider {
  if (blocked.length === 0) return provider;
  return {
    async getBusyIntervals(range: Interval) {
      const busy = await provider.getBusyIntervals(range);
      const extra = blocked.filter((b) => b.start < range.end && b.end > range.start);
      return [...busy, ...extra];
    },
  };
}

/**
 * What the booking wizard's date strip needs: closed weekdays (JS numbering, 0 = Sunday)
 * and each day off as YYYY-MM-DD, for the next ~6 weeks it can show.
 */
export function bookingDayLists(schedule: ScheduleSettings | undefined): {
  closedWeekdays: number[];
  blockedDates: string[];
} {
  const rules = rulesFromSchedule(schedule);
  const closedWeekdays: number[] = [];
  for (let isoDay = 1; isoDay <= 7; isoDay++) {
    if ((rules.weeklyHours[isoDay] ?? []).length === 0) closedWeekdays.push(isoDay % 7);
  }
  const blockedDates: string[] = [];
  for (const range of schedule?.blockedDates ?? []) {
    let day = DateTime.fromISO(range.from);
    const last = DateTime.fromISO(range.to || range.from);
    for (let n = 0; day.isValid && last.isValid && day <= last && n < 366; n++) {
      blockedDates.push(day.toISODate()!);
      day = day.plus({ days: 1 });
    }
  }
  return { closedWeekdays, blockedDates };
}
