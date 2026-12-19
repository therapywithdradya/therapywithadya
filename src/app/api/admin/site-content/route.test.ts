import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ draftMode: async () => ({ isEnabled: false }) }));

const mockRevalidate = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath: (...args: unknown[]) => mockRevalidate(...args) }));

const mockAuth = vi.fn();
vi.mock("@/lib/admin/auth", () => ({ isAuthenticatedAdmin: () => mockAuth() }));

/** A tiny stand-in for the database: one site_settings row, or a missing table. */
const db: { row: Record<string, unknown> | null; tableMissing: boolean } = { row: null, tableMissing: false };

function query(table: string) {
  const missing = table === "site_settings" && db.tableMissing;
  const result = () =>
    table === "site_settings"
      ? missing
        ? { data: null, error: { message: "relation does not exist" } }
        : { data: db.row ? structuredClone(db.row) : null, error: null }
      : { data: [], error: null };
  const chain = {
    select: () => chain,
    eq: () => chain,
    in: () => Promise.resolve(result()),
    maybeSingle: () => Promise.resolve(result()),
    update: (values: Record<string, unknown>) => ({
      eq: () => {
        db.row = { ...db.row, ...structuredClone(values) };
        return Promise.resolve({ error: null });
      },
    }),
    insert: (values: Record<string, unknown>) => {
      db.row = structuredClone(values);
      return Promise.resolve({ error: null });
    },
  };
  return chain;
}
vi.mock("@/lib/supabase/admin", () => ({ getSupabaseAdmin: () => ({ from: query }) }));

import { GET, POST, PUT } from "./route";
import { resolveDynamicSessionBySlug } from "@/lib/site-content.server";

const withHero = (title: string) => {
  const c = structuredClone(DEFAULT_SITE_CONTENT);
  c.hero.tagline = title;
  return c;
};
const put = (content: unknown) =>
  PUT(new Request("https://example.com", { method: "PUT", body: JSON.stringify({ content }) }));
const act = (action: string) =>
  POST(new Request("https://example.com", { method: "POST", body: JSON.stringify({ action }) }));
type State = {
  ready: boolean;
  error?: string;
  content: typeof DEFAULT_SITE_CONTENT;
  published: typeof DEFAULT_SITE_CONTENT;
  hasUnpublishedChanges: boolean;
  canUndoPublish: boolean;
};
const json = async (res: Response) => (await res.json()) as State;

describe("/api/admin/site-content", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue(true);
    db.row = null;
    db.tableMissing = false;
  });

  it("refuses anyone who is not logged in", async () => {
    mockAuth.mockResolvedValue(false);
    expect((await GET()).status).toBe(401);
    expect((await put(withHero("x"))).status).toBe(401);
    expect((await act("publish")).status).toBe(401);
  });

  it("saves a draft without changing the live site", async () => {
    const res = await put(withHero("Draft hero"));
    expect(res.status).toBe(200);
    const body = await json(res);
    expect(body.content.hero.tagline).toBe("Draft hero");
    expect(body.published.hero.tagline).toBe(DEFAULT_SITE_CONTENT.hero.tagline);
    expect(body.hasUnpublishedChanges).toBe(true);
    expect(mockRevalidate).not.toHaveBeenCalled();
  });

  it("publishes the draft, then undo brings the old version back", async () => {
    await put(withHero("Version 1"));
    await act("publish");
    await put(withHero("Version 2"));

    const published = await json(await act("publish"));
    expect(published.published.hero.tagline).toBe("Version 2");
    expect(published.canUndoPublish).toBe(true);
    expect(mockRevalidate).toHaveBeenCalledWith("/", "layout");

    const undone = await json(await act("revert"));
    expect(undone.published.hero.tagline).toBe("Version 1");
    expect(undone.content.hero.tagline).toBe("Version 1");
    expect(undone.canUndoPublish).toBe(false);
  });

  it("discard throws away draft edits", async () => {
    await put(withHero("Live"));
    await act("publish");
    await put(withHero("Unwanted"));
    const body = await json(await act("discard"));
    expect(body.content.hero.tagline).toBe("Live");
    expect(body.hasUnpublishedChanges).toBe(false);
  });

  it("rejects bad content with a message the editor can show", async () => {
    const c = structuredClone(DEFAULT_SITE_CONTENT);
    c.sessions = [];
    const res = await put(c);
    expect(res.status).toBe(400);
    expect((await json(res)).error).toMatch(/session/i);
  });

  it("rejects an unknown action and undo with nothing to undo", async () => {
    expect((await act("delete-everything")).status).toBe(400);
    await put(withHero("Only"));
    expect((await act("revert")).status).toBe(400);
  });

  it("explains the one-time database update when the table is missing", async () => {
    db.tableMissing = true;
    const state = await json(await GET());
    expect(state.ready).toBe(false);
    const res = await put(withHero("x"));
    expect(res.status).toBe(409);
    expect((await json(res)).error).toMatch(/0009_site_settings/);
  });
});

describe("hidden sessions", () => {
  beforeEach(() => {
    mockAuth.mockResolvedValue(true);
    db.row = null;
    db.tableMissing = false;
  });

  it("cannot be booked once the hiding is published, and can before", async () => {
    const c = structuredClone(DEFAULT_SITE_CONTENT);
    const slug = c.sessions[1]!.slug;
    c.sessions[1] = { ...c.sessions[1]!, visible: false };
    await put(c);
    // Draft only: still bookable.
    expect(await resolveDynamicSessionBySlug(slug)).toBeDefined();
    await act("publish");
    expect(await resolveDynamicSessionBySlug(slug)).toBeUndefined();
    expect(await resolveDynamicSessionBySlug(c.sessions[0]!.slug)).toBeDefined();
  });
});
