import "server-only";

import { draftMode } from "next/headers";
import { cache } from "react";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getSessionBySlug } from "@/lib/booking/session-config";
import {
  DEFAULT_SITE_CONTENT,
  isVisible,
  mergeSiteContent,
  normalizeSiteContent,
  type EditableSessionItem,
  type EditableSiteContent,
} from "@/lib/site-content-types";

/** Old storage: JSON text in practitioner_profile row 'site_content' (before migration 0009). */
export const SITE_CONTENT_ROW_ID = "site_content";
/** New storage: the single row of public.site_settings. */
export const SITE_SETTINGS_ROW_ID = "site";

const withRequestCache =
  typeof cache === "function"
    ? cache
    : <T extends (...args: never[]) => unknown>(fn: T) => fn;

function build(stored: unknown): EditableSiteContent {
  return normalizeSiteContent(mergeSiteContent(DEFAULT_SITE_CONTENT, stored));
}

export type SiteSettingsState = {
  /** False until migration 0009 has been run; the editor then explains what to do. */
  ready: boolean;
  draft: EditableSiteContent;
  published: EditableSiteContent;
  hasUnpublishedChanges: boolean;
  canUndoPublish: boolean;
  publishedAt: string | null;
  updatedAt: string | null;
};

/** Content saved by the editor before migration 0009, including the old 'primary' profile overrides. */
async function loadLegacyContent(): Promise<EditableSiteContent> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("practitioner_profile")
    .select("*")
    .in("id", ["primary", SITE_CONTENT_ROW_ID]);

  if (error || !data || data.length === 0) {
    return build(undefined);
  }

  const primaryRow = data.find((r) => r.id === "primary");
  const contentRow = data.find((r) => r.id === SITE_CONTENT_ROW_ID);

  let parsedOverride: unknown = undefined;
  if (contentRow?.about_intro) {
    try {
      parsedOverride = JSON.parse(contentRow.about_intro);
    } catch {
      parsedOverride = undefined;
    }
  }

  const merged = build(parsedOverride);

  if (primaryRow) {
    if (primaryRow.name?.trim()) merged.brand.practitionerName = primaryRow.name.trim();
    if (primaryRow.tagline?.trim()) merged.hero.tagline = primaryRow.tagline.trim();
    if (primaryRow.about_title?.trim()) merged.homeSections.aboutTitle = primaryRow.about_title.trim();
    if (primaryRow.about_intro?.trim()) merged.homeSections.aboutIntro = primaryRow.about_intro.trim();
    if (primaryRow.profile_image_url?.trim()) {
      merged.homeSections.portraitUrl = primaryRow.profile_image_url.trim();
    }
    if (primaryRow.hero_image_url?.trim()) {
      merged.hero.imageUrl = primaryRow.hero_image_url.trim();
    }
    if (primaryRow.email !== undefined && primaryRow.email !== null) {
      merged.contact.email = primaryRow.email.trim();
    }
    if (primaryRow.phone !== undefined) {
      merged.contact.phone = primaryRow.phone?.trim() ?? "";
    }
    if (primaryRow.location !== undefined && primaryRow.location !== null) {
      merged.contact.location = primaryRow.location.trim();
    }
  }

  return merged;
}

/**
 * Reads the draft and published copies. Falls back to the old storage when the
 * site_settings table does not exist yet, so the site keeps working before the migration.
 */
/** Uncached: the admin API reads this right after writing. */
export async function readSiteSettingsState(): Promise<SiteSettingsState> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", SITE_SETTINGS_ROW_ID)
      .maybeSingle();

    if (error) {
      // Table missing (migration 0009 not run) or database unreachable: use the old storage.
      const legacy = await loadLegacyContent();
      return {
        ready: false,
        draft: legacy,
        published: legacy,
        hasUnpublishedChanges: false,
        canUndoPublish: false,
        publishedAt: null,
        updatedAt: null,
      };
    }

    if (!data) {
      // Table exists but nothing saved yet: start from whatever the old editor saved.
      const legacy = await loadLegacyContent();
      return {
        ready: true,
        draft: legacy,
        published: legacy,
        hasUnpublishedChanges: false,
        canUndoPublish: false,
        publishedAt: null,
        updatedAt: null,
      };
    }

    const published = build(data.published ?? undefined);
    const draft = data.draft ? build(data.draft) : structuredClone(published);
    return {
      ready: true,
      draft,
      published,
      hasUnpublishedChanges: JSON.stringify(draft) !== JSON.stringify(published),
      canUndoPublish: Boolean(data.previous),
      publishedAt: data.published_at,
      updatedAt: data.updated_at,
    };
  } catch {
    const fallback = build(undefined);
    return {
      ready: false,
      draft: fallback,
      published: fallback,
      hasUnpublishedChanges: false,
      canUndoPublish: false,
      publishedAt: null,
      updatedAt: null,
    };
  }
}

/** Same as readSiteSettingsState, read once per page render. */
export const getSiteSettingsState = withRequestCache(readSiteSettingsState);

async function isPreviewing(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    // Outside a request (tests, build steps): never preview.
    return false;
  }
}

/**
 * Website content for pages. Visitors get the published copy; the admin's
 * preview (Next.js draft mode) gets the draft.
 */
export const getSiteContent = withRequestCache(async (): Promise<EditableSiteContent> => {
  const state = await getSiteSettingsState();
  return (await isPreviewing()) ? state.draft : state.published;
});

/**
 * Published content only, whatever the request's preview state.
 * Use for anything that takes money or blocks time: prices, sessions, booking hours.
 */
export async function getPublishedSiteContent(): Promise<EditableSiteContent> {
  return (await getSiteSettingsState()).published;
}

/**
 * Resolves a bookable session by slug (supporting legacy aliases) from the published
 * content, falling back to the static defaults. Hidden sessions cannot be booked.
 */
export async function resolveDynamicSessionBySlug(
  slug: string,
): Promise<EditableSessionItem | undefined> {
  const normalizedSlug =
    slug === "session-a-60"
      ? "individual-therapy-60"
      : slug === "session-b-90"
        ? "couples-therapy"
        : slug;

  try {
    const content = await getPublishedSiteContent();
    const match = content.sessions.find((s) => s.slug === normalizedSlug);
    if (match) {
      return isVisible(match) ? match : undefined;
    }
  } catch {
    // Fallback to static session defaults below
  }

  return getSessionBySlug(slug);
}
