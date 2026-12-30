import { describe, expect, it, vi } from "vitest";
import type { PublicEvent } from "@/types/database";

vi.mock("server-only", () => ({}));

import { getDummyEventsAndWorkshops } from "@/content/dummy-data";
import { splitEvents } from "./events";

const now = Date.parse("2026-12-31T00:00:00Z");
const event = (id: string, starts_at: string | null, ends_at: string | null = null): PublicEvent => ({
  id,
  slug: id,
  kind: "workshop",
  title: id,
  description: "",
  starts_at,
  ends_at,
  location: null,
  image_path: null,
  is_published: true,
  created_at: "2026-01-01T00:00:00Z",
});
const ids = (list: PublicEvent[]) => list.map((e) => e.id);

describe("splitEvents", () => {
  it("keeps events without a date apart from upcoming and past ones", () => {
    const split = splitEvents(
      [
        event("later", "2027-02-01T10:00:00Z"),
        event("topic", null),
        event("old", "2026-01-01T10:00:00Z"),
        event("soon", "2027-01-05T10:00:00Z"),
        event("recent", "2026-12-01T10:00:00Z"),
        event("running", "2026-12-30T10:00:00Z", "2027-01-02T10:00:00Z"),
      ],
      now,
    );
    expect(ids(split.topics)).toEqual(["topic"]);
    expect(ids(split.upcoming)).toEqual(["running", "soon", "later"]);
    expect(ids(split.past)).toEqual(["recent", "old"]);
  });
});

describe("built-in event cards", () => {
  it("never show an invented date or venue", () => {
    const cards = getDummyEventsAndWorkshops();
    expect(cards.length).toBeGreaterThan(0);
    for (const card of cards) {
      expect(card).toMatchObject({ starts_at: null, ends_at: null, location: null });
    }
  });
});
