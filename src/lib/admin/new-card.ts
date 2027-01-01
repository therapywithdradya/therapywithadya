import { MAX_PACKAGE_SESSIONS } from "@/lib/booking/packages";
import { slugify } from "@/lib/site-content-sanitize";
import type {
  EditableApproachItem,
  EditableCrisisResource,
  EditableQualificationItem,
  EditableServiceItem,
  EditableSessionItem,
  EditableWorkCard,
} from "@/lib/site-content-types";

/** Starting values and checks for the "Add card" popups in /admin. */

/** Bookings store the session address and allow 60 characters at most. */
const MAX_SLUG_LENGTH = 60;

/** Web address made from the title, with -2, -3… when another card already uses it. */
export function uniqueSlug(title: string, taken: readonly string[], fallback: string): string {
  const base = slugify(slugify(title).replace(/-{2,}/g, "-").slice(0, MAX_SLUG_LENGTH)) || fallback;
  if (!taken.includes(base)) return base;
  for (let n = 2; ; n += 1) {
    const suffix = `-${n}`;
    const slug = `${slugify(base.slice(0, MAX_SLUG_LENGTH - suffix.length))}${suffix}`;
    if (!taken.includes(slug)) return slug;
  }
}

export const blankSession = (): EditableSessionItem => ({
  slug: "",
  name: "",
  description: "",
  approaches: "",
  whoItFor: "",
  durationMinutes: 60,
  durationLabel: "",
  bufferMinutes: 15,
  pricePaise: 0,
});

export const blankService = (): EditableServiceItem => ({
  slug: "",
  eyebrow: "",
  title: "",
  hook: "",
  shortDescription: "",
  longDescription: "",
  highlightsTitle: "",
  highlights: [],
  href: "/contact",
  linkLabel: "Enquire now",
});

export const blankWorkCard = (): EditableWorkCard => ({ eyebrow: "", description: "" });
export const blankApproach = (): EditableApproachItem => ({ name: "", desc: "" });
export const blankQualification = (): EditableQualificationItem => ({ title: "", issuer: "" });
export const blankHelpline = (): EditableCrisisResource => ({ label: "", tel: "" });

/** Each check returns what to fix, or null when the card can be saved. */
export function checkSession(s: EditableSessionItem): string | null {
  if (!s.name.trim()) return "Enter a title for the session.";
  if (s.pricePaise < 100) return "Enter a fee of at least ₹1.";
  if (s.durationMinutes < 15 || s.durationMinutes > 240) {
    return "Enter a calendar duration between 15 and 240 minutes.";
  }
  if (s.bufferMinutes > 60) return "Enter a buffer of 60 minutes or less.";
  if (s.packageSessions === 1 || (s.packageSessions ?? 0) > MAX_PACKAGE_SESSIONS) {
    return `Enter 2 to ${MAX_PACKAGE_SESSIONS} sessions for a package, or leave the box empty for a single session.`;
  }
  return null;
}

export const checkService = (s: EditableServiceItem): string | null =>
  s.title.trim() ? null : "Enter a title for the service.";

export const checkWorkCard = (c: EditableWorkCard): string | null =>
  c.eyebrow.trim() ? null : "Enter a title for the card.";

export const checkApproach = (a: EditableApproachItem): string | null =>
  a.name.trim() ? null : "Enter a name for the approach.";

export const checkQualification = (q: EditableQualificationItem): string | null =>
  q.title.trim() ? null : "Enter a title for the qualification.";

export function checkHelpline(h: EditableCrisisResource): string | null {
  if (!h.label.trim()) return "Enter the helpline's name.";
  if (!/\d/.test(h.tel)) return "Enter the helpline's phone number.";
  return null;
}
