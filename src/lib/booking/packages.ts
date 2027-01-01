/** Session packages: paid once, with only the first session booked online. */

export const MIN_PACKAGE_SESSIONS = 2;
export const MAX_PACKAGE_SESSIONS = 12;

type Priced = { durationMinutes: number; pricePaise: number; packageSessions?: number };

/**
 * How much a package saves over booking the same sessions one at a time.
 * Returns 0 unless exactly one single session has the same length to compare with.
 */
export function packageSavingPaise(item: Priced, all: readonly Priced[]): number {
  if (!item.packageSessions) return 0;
  const singles = all.filter((s) => !s.packageSessions && s.durationMinutes === item.durationMinutes);
  const [single] = singles;
  if (!single || singles.length > 1) return 0;
  return Math.max(0, single.pricePaise * item.packageSessions - item.pricePaise);
}

/** "the other 2 sessions", or "the other session" for a package of two. */
export function remainingSessions(packageSessions: number): string {
  const left = packageSessions - 1;
  return left === 1 ? "the other session" : `the other ${left} sessions`;
}

/** Shown to the client wherever only one date appears next to a package price. */
export function packageNote(packageSessions: number): string {
  return `Your payment covers all ${packageSessions} sessions. This booking is for your first one, and Dr. Adya will arrange ${remainingSessions(packageSessions)} with you.`;
}
