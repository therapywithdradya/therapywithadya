import { MAX_PACKAGE_SESSIONS, MIN_PACKAGE_SESSIONS } from "@/lib/booking/packages";
import { isToneName } from "@/lib/card-tones";
import {
  DEFAULT_SITE_CONTENT,
  isVisible,
  mergeSiteContent,
  normalizeSiteContent,
  type EditableSiteContent,
} from "@/lib/site-content-types";

/** A problem with content sent from /admin that the editor should fix before saving. */
export class SiteContentInputError extends Error {}

/** Keep a card colour only if it names a real tone; otherwise use the rotation. */
function withValidTone<T extends { tone?: unknown }>(item: T): T {
  return { ...item, tone: isToneName(item.tone) ? item.tone : undefined };
}

/** A package has at least two sessions; anything less is an ordinary session. */
function cleanPackageSessions(value: unknown): number | undefined {
  const count = Math.round(Number(value) || 0);
  return count >= MIN_PACKAGE_SESSIONS ? Math.min(MAX_PACKAGE_SESSIONS, count) : undefined;
}

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

/**
 * Turns whatever the admin sent into complete, safe website content:
 * merged over the defaults, numbers clamped, session slugs cleaned, lists repaired.
 * Throws SiteContentInputError for problems the editor must fix.
 */
export function sanitizeSiteContent(input: unknown): EditableSiteContent {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new SiteContentInputError("Missing site content payload.");
  }

  const merged = mergeSiteContent(DEFAULT_SITE_CONTENT, input);
  merged.brand.clientCount = Math.max(0, Math.round(Number(merged.brand.clientCount) || 0));
  merged.legalAndSafety.policies.cancellationNoticeHours = Math.max(
    0,
    Math.round(Number(merged.legalAndSafety.policies.cancellationNoticeHours) || 24),
  );

  merged.sessions = (Array.isArray(merged.sessions) ? merged.sessions : [])
    .filter((s) => s && typeof s.slug === "string" && typeof s.name === "string")
    .filter((s) => s.slug.trim() && s.name.trim())
    .map((s) => ({
      ...s,
      slug: slugify(s.slug),
      name: s.name.trim(),
      description: String(s.description ?? "").trim(),
      approaches: s.approaches?.trim() || undefined,
      whoItFor: String(s.whoItFor ?? "").trim(),
      durationLabel: s.durationLabel?.trim() || undefined,
      durationMinutes: Math.max(15, Math.min(240, Math.round(Number(s.durationMinutes) || 60))),
      bufferMinutes: Math.max(0, Math.min(60, Math.round(Number(s.bufferMinutes) || 15))),
      pricePaise: Math.max(100, Math.round(Number(s.pricePaise) || 100000)),
      packageSessions: cleanPackageSessions(s.packageSessions),
      visible: s.visible === false ? false : undefined,
    }))
    .map(withValidTone);

  const slugs = merged.sessions.map((s) => s.slug);
  if (new Set(slugs).size !== slugs.length) {
    throw new SiteContentInputError("Two sessions have the same web address (slug). Give each a different one.");
  }
  if (!merged.sessions.some(isVisible)) {
    throw new SiteContentInputError("At least one booking session must stay visible.");
  }

  merged.services = (Array.isArray(merged.services) ? merged.services : [])
    .filter((s) => s && typeof s.title === "string" && s.title.trim())
    .map((s) => ({
      ...s,
      slug: slugify(s.slug || s.title) || "service",
      approaches: s.approaches?.trim() || undefined,
      visible: s.visible === false ? false : undefined,
    }))
    .map(withValidTone);

  merged.aboutPage.professionalWork = merged.aboutPage.professionalWork.map(withValidTone);
  merged.aboutPage.approaches = merged.aboutPage.approaches.map(withValidTone);
  merged.aboutPage.qualifications = merged.aboutPage.qualifications.map(withValidTone);

  return normalizeSiteContent(merged);
}
