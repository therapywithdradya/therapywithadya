import "server-only";

import { bookingRules } from "@/lib/booking/booking-rules";
import { createGoogleBusyProvider } from "@/lib/calendar/google";
import { overlaps, parseIntervals } from "./intervals";
import { isRequestedSlotAvailable, type SlotAvailabilityResult } from "./slots";
import { createSupabaseBookedProvider } from "./supabase";
import type { Interval, SessionTiming } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Server-side check of one requested start time before a hold is created.
 * Reads Google Calendar without the cache. Throws when a provider is down,
 * so the caller fails closed and nobody pays for an unchecked slot.
 */
export async function checkRequestedSlot(
  start: Date,
  session: SessionTiming,
): Promise<SlotAvailabilityResult> {
  const range: Interval = {
    start: new Date(start.getTime() - DAY_MS),
    end: new Date(start.getTime() + DAY_MS),
  };

  const [busy, booked] = await Promise.all([
    createGoogleBusyProvider({ fresh: true }).getBusyIntervals(range),
    createSupabaseBookedProvider().getBookedRanges(range),
  ]);

  return isRequestedSlotAvailable({
    start,
    session,
    busy,
    booked,
    now: new Date(),
    rules: bookingRules,
  });
}

/**
 * True when the practitioner's calendar has nothing overlapping this session.
 * Used after payment, so notice and opening-hours rules are not re-applied.
 */
export async function isCalendarFree(range: Interval): Promise<boolean> {
  const busy = await createGoogleBusyProvider({ fresh: true }).getBusyIntervals(range);
  return !parseIntervals(busy).some((interval) => overlaps(interval, range));
}
