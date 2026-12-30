import type { PublicEvent } from "@/types/database";

type DatedEvent = PublicEvent & { starts_at: string };

const isDated = (event: PublicEvent): event is DatedEvent => event.starts_at !== null;

/** Sorts events into topics without a date, upcoming (soonest first) and past (latest first). */
export function splitEvents(
  events: PublicEvent[],
  nowMs: number,
): { topics: PublicEvent[]; upcoming: DatedEvent[]; past: DatedEvent[] } {
  const dated = events.filter(isDated);
  const isUpcoming = (event: DatedEvent) => Date.parse(event.ends_at ?? event.starts_at) >= nowMs;

  return {
    topics: events.filter((event) => !isDated(event)),
    upcoming: dated
      .filter(isUpcoming)
      .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)),
    past: dated
      .filter((event) => !isUpcoming(event))
      .sort((a, b) => Date.parse(b.starts_at) - Date.parse(a.starts_at)),
  };
}
