import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/admin/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { SiteSettingsRow } from "@/types/database";
import {
  readSiteSettingsState,
  SITE_SETTINGS_ROW_ID,
} from "@/lib/site-content.server";
import { sanitizeSiteContent, SiteContentInputError } from "@/lib/site-content-sanitize";

const MIGRATION_MESSAGE =
  "The website editor needs a one-time database update. Run supabase/migrations/0009_site_settings.sql in the Supabase SQL editor, then try again.";

function unauthorized(): Response {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

function serverError(err: unknown): Response {
  return NextResponse.json(
    { error: err instanceof Error ? err.message : String(err) },
    { status: 500 },
  );
}

/** Every public page reads site content, so refresh them all. */
function refreshSite(): void {
  revalidatePath("/", "layout");
}

async function stateResponse(): Promise<Response> {
  const state = await readSiteSettingsState();
  return NextResponse.json({
    ready: state.ready,
    content: state.draft,
    published: state.published,
    hasUnpublishedChanges: state.hasUnpublishedChanges,
    canUndoPublish: state.canUndoPublish,
    publishedAt: state.publishedAt,
    updatedAt: state.updatedAt,
  });
}

/** The draft the editor works on, plus publish status. */
export async function GET(): Promise<Response> {
  if (!(await isAuthenticatedAdmin())) return unauthorized();
  try {
    return await stateResponse();
  } catch (err) {
    return serverError(err);
  }
}

/** Saves the draft. Visitors do not see it until it is published. */
export async function PUT(request: Request): Promise<Response> {
  if (!(await isAuthenticatedAdmin())) return unauthorized();

  try {
    const body = (await request.json().catch(() => null)) as { content?: unknown } | null;
    const content = sanitizeSiteContent(body?.content);

    const state = await readSiteSettingsState();
    if (!state.ready) {
      return NextResponse.json({ error: MIGRATION_MESSAGE }, { status: 409 });
    }

    const supabase = getSupabaseAdmin();
    const { data: existing, error: readError } = await supabase
      .from("site_settings")
      .select("id")
      .eq("id", SITE_SETTINGS_ROW_ID)
      .maybeSingle();
    if (readError) return serverError(readError);

    const nowIso = new Date().toISOString();
    const { error } = existing
      ? await supabase
          .from("site_settings")
          .update({ draft: content, updated_at: nowIso })
          .eq("id", SITE_SETTINGS_ROW_ID)
      : await supabase.from("site_settings").insert({
          id: SITE_SETTINGS_ROW_ID,
          draft: content,
          // First save: what visitors see now becomes the published copy.
          published: state.published,
          published_at: nowIso,
          updated_at: nowIso,
        });
    if (error) return serverError(error);

    return await stateResponse();
  } catch (err) {
    if (err instanceof SiteContentInputError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return serverError(err);
  }
}

type Action = "publish" | "revert" | "discard";

/**
 * publish: the draft goes live; the old live copy is kept for undo.
 * revert:  undo the last publish (draft and live both go back).
 * discard: throw away unpublished draft edits.
 */
export async function POST(request: Request): Promise<Response> {
  if (!(await isAuthenticatedAdmin())) return unauthorized();

  try {
    const body = (await request.json().catch(() => null)) as { action?: string } | null;
    const action = body?.action as Action | undefined;
    if (action !== "publish" && action !== "revert" && action !== "discard") {
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data: row, error: readError } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", SITE_SETTINGS_ROW_ID)
      .maybeSingle();
    if (readError) {
      return NextResponse.json({ error: MIGRATION_MESSAGE }, { status: 409 });
    }
    if (!row) {
      return NextResponse.json({ error: "Nothing saved yet. Save a draft first." }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    let update: Partial<SiteSettingsRow>;
    if (action === "publish") {
      if (!row.draft) {
        return NextResponse.json({ error: "There is no draft to publish." }, { status: 400 });
      }
      // Re-check the draft so a bad stored copy can never go live.
      const draft = sanitizeSiteContent(row.draft);
      update = { previous: row.published, published: draft, draft, published_at: nowIso, updated_at: nowIso };
    } else if (action === "revert") {
      if (!row.previous) {
        return NextResponse.json({ error: "There is no earlier version to go back to." }, { status: 400 });
      }
      update = { published: row.previous, draft: row.previous, previous: null, published_at: nowIso, updated_at: nowIso };
    } else {
      update = { draft: row.published, updated_at: nowIso };
    }

    const { error } = await supabase.from("site_settings").update(update).eq("id", SITE_SETTINGS_ROW_ID);
    if (error) return serverError(error);

    if (action !== "discard") refreshSite();
    return await stateResponse();
  } catch (err) {
    if (err instanceof SiteContentInputError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return serverError(err);
  }
}
