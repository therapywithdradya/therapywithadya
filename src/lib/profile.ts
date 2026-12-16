import "server-only";

import { currentUser } from "@clerk/nextjs/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { ProfileRow } from "@/types/database";

/**
 * The client's profile, created on their first request after signing up.
 * Pass the user ID from the verified session only.
 */
export async function getOrCreateProfile(userId: string): Promise<ProfileRow> {
  const existing = await findProfile(userId);
  if (existing) {
    return existing;
  }

  const user = await currentUser();
  if (!user || user.id !== userId) {
    throw new Error("Could not load the logged-in user.");
  }

  // Upsert, because two requests can arrive together. It must return the row itself:
  // Next.js remembers identical reads during a page load, so reading again after
  // saving would still say that there is no profile.
  const { data, error } = await getSupabaseAdmin()
    .from("profiles")
    .upsert(
      {
        clerk_user_id: userId,
        name: (user.fullName ?? "").slice(0, 100),
        email: (user.primaryEmailAddress?.emailAddress ?? "").toLowerCase(),
      },
      { onConflict: "clerk_user_id" },
    )
    .select("*")
    .single();
  if (error) {
    throw new Error("Could not create the client profile.", { cause: error });
  }
  return data;
}

/**
 * Remembers the contact details from the latest booking, to fill in the next one.
 * Changes the contact email only, never the Clerk login email. Does not throw: the
 * booking has its own copy, so a failure here must not stop it.
 */
export async function saveContactDetails(
  profile: ProfileRow,
  details: { name: string; email: string; phone: string },
): Promise<void> {
  const next = { ...details, email: details.email.toLowerCase() };
  if (
    next.name === profile.name &&
    next.email === profile.email &&
    next.phone === profile.phone
  ) {
    return;
  }

  try {
    const { error } = await getSupabaseAdmin()
      .from("profiles")
      .update(next)
      .eq("id", profile.id);
    if (error) throw error;
  } catch (err) {
    console.error("[Profile] Could not save contact details:", err);
  }
}

async function findProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("profiles")
    .select("*")
    .eq("clerk_user_id", userId)
    .maybeSingle();
  if (error) {
    throw new Error("Could not read the client profile.", { cause: error });
  }
  return data;
}
