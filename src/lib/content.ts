import "server-only";
import type { ToneName } from "@/lib/card-tones";

import {
  getDummyEventsAndWorkshops,
  getDummyGalleryItems,
  getDummyTestimonials,
} from "@/content/dummy-data";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { packageSavingPaise } from "@/lib/booking/packages";
import { sessions as defaultSessions } from "@/lib/booking/session-config";
import { site } from "@/content/site";
import { getSiteContent } from "@/lib/site-content.server";
import {
  DEFAULT_GALLERY_CATEGORIES,
  getPersistedCategories,
  type GalleryCategoryRecord,
} from "@/lib/gallery-categories";

import type {
  GalleryItemRow,
  PractitionerProfileRow,
  PublicEvent,
  TestimonialRow,
} from "@/types/database";
import { isVisible } from "@/lib/site-content-types";

export type PublicSession = {
  slug: string;
  name: string;
  description: string;
  whoItFor: string;
  approaches?: string;
  durationMinutes: number;
  durationLabel?: string;
  mode: "online";
  priceLabel: string | null;
  /** Set for a package: how many sessions the price covers. */
  packageSessions?: number;
  /** "Save ₹300" when a package is cheaper than booking one at a time. */
  savingLabel: string | null;
  /** Card colour picked in admin. */
  tone?: ToneName;
};

const unsetFeeLabel = "Fee confirmed at booking";

function formatInrFromPaise(pricePaise: number): string {
  const sign = pricePaise < 0 ? "-" : "";
  const absolute = Math.abs(pricePaise);
  const rupees = Math.trunc(absolute / 100);
  const paise = absolute % 100;
  const grouped = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(rupees);

  if (paise === 0) {
    return `${sign}₹${grouped}`;
  }
  return `${sign}₹${grouped}.${String(paise).padStart(2, "0")}`;
}

function priceLabelFor(pricePaise: number): string | null {
  if (!Number.isInteger(pricePaise) || pricePaise <= 0) {
    return unsetFeeLabel;
  }

  return formatInrFromPaise(pricePaise);
}

export async function getSessions(): Promise<PublicSession[]> {
  let activeSessions: Array<(typeof defaultSessions)[number] & { tone?: ToneName }> = [...defaultSessions];
  try {
    const content = await getSiteContent();
    if (content.sessions && content.sessions.length > 0) {
      activeSessions = content.sessions.filter(isVisible);
    }
  } catch {
    // fallback to defaults
  }

  return activeSessions.map((session) => {
    const saving = packageSavingPaise(session, activeSessions);
    return {
      slug: session.slug,
      name: session.name,
      description: session.description,
      whoItFor: session.whoItFor,
      approaches: session.approaches,
      durationMinutes: session.durationMinutes,
      durationLabel: session.durationLabel,
      mode: "online",
      priceLabel: priceLabelFor(session.pricePaise),
      packageSessions: session.packageSessions,
      savingLabel: saving > 0 ? `Save ${formatInrFromPaise(saving)}` : null,
      tone: session.tone,
    };
  });
}

export async function getPractitionerProfile(): Promise<PractitionerProfileRow> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("practitioner_profile")
      .select("*")
      .eq("id", "primary")
      .maybeSingle();

    if (!error && data) {
      return data;
    }
  } catch {
    // fallback below
  }

  return {
    id: "primary",
    name: site.practitionerName,
    tagline: site.tagline,
    about_title: site.home.aboutTitle,
    about_intro: site.home.aboutIntro,
    profile_image_url: site.home.portrait.src,
    hero_image_url: site.home.heroImage.src,
    email: site.email,
    phone: site.phone || null,
    location: site.location,
    fee_60_min: 1500,
    fee_90_min: 2500,
    updated_at: new Date().toISOString(),
  };
}

export async function getTestimonials(): Promise<TestimonialRow[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_approved", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      const cleaned = data.filter(
        (item) =>
          !/\[(?:DUMMY|PLACEHOLDER)\]/i.test(item.quote) &&
          !/^dummy client/i.test(item.display_name.trim()),
      );
      if (cleaned.length > 0) {
        return cleaned;
      }
    }
  } catch {
    // fallback
  }

  return getDummyTestimonials();
}

export async function getEventsAndWorkshops(): Promise<PublicEvent[]> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("events_workshops")
      .select("*")
      .eq("is_published", true)
      .order("starts_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data;
    }
  } catch {
    // fallback
  }

  return getDummyEventsAndWorkshops();
}

export type PublicGalleryCategory = GalleryCategoryRecord;

export async function getGalleryCategories(): Promise<PublicGalleryCategory[]> {
  try {
    const supabase = getSupabaseAdmin();
    return await getPersistedCategories(supabase);
  } catch {
    // fallback
  }

  return [...DEFAULT_GALLERY_CATEGORIES];
}

export async function getGalleryItems(): Promise<GalleryItemRow[]> {
  const defaultItems = getDummyGalleryItems();

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("is_published", true)
      .neq("category", "category_config")
      .neq("category", "placeholder")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      const userPhotos = data.filter(
        (item) => item.category !== "category_config" && !item.image_path.startsWith("config://"),
      );
      const hasPracticePhotos = userPhotos.some((item) => item.image_path.startsWith("/images/"));
      if (hasPracticePhotos) {
        return userPhotos;
      }
      // Keep standard practice photos first, and append newly uploaded photos
      return [...defaultItems, ...userPhotos];
    }
  } catch {
    // fallback
  }

  return defaultItems;
}



