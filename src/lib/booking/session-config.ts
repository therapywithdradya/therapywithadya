import "server-only";

import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";

export type SessionConfig = {
  slug: string;
  name: string;
  description: string;
  whoItFor: string;
  approaches?: string;
  durationMinutes: number;
  durationLabel?: string;
  bufferMinutes: number;
  pricePaise: number;
  /** Set for a package: how many sessions the price covers. */
  packageSessions?: number;
};

/**
 * Default session offerings, used when the website content cannot be read.
 * Checkout calls assertPayable before creating an order.
 */
export const sessions: readonly SessionConfig[] = DEFAULT_SITE_CONTENT.sessions;

export function getSessionBySlug(slug: string): SessionConfig | undefined {
  if (slug === "session-a-60") {
    return sessions.find((s) => s.slug === "individual-therapy-60");
  }
  if (slug === "session-b-90") {
    return sessions.find((s) => s.slug === "couples-therapy");
  }
  return sessions.find((session) => session.slug === slug);
}

export function assertPayable(session: SessionConfig): void {
  if (!Number.isInteger(session.pricePaise) || session.pricePaise <= 0) {
    throw new Error(
      `Session "${session.slug}" is not payable. pricePaise must be a positive integer.`,
    );
  }
}
