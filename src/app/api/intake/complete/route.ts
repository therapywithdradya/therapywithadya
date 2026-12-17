import { NextResponse } from "next/server";
import { getUserId, unauthorized } from "@/lib/auth";
import { getOrCreateProfile, markIntakeComplete } from "@/lib/profile";

const headers = { "Cache-Control": "private, no-store" };

/**
 * The client says they submitted the intake form. The site cannot see the form's
 * responses, so this only records the time, for the profile of the logged-in user.
 */
export async function POST(): Promise<Response> {
  const userId = await getUserId();
  if (!userId) {
    return unauthorized();
  }

  try {
    const profile = await getOrCreateProfile(userId);
    await markIntakeComplete(profile);
  } catch (err) {
    console.error("[Intake] Could not record the intake step:", err);
    return NextResponse.json(
      {
        error: "service_unavailable",
        message: "We couldn't save this step. Please try again in a moment.",
      },
      { status: 503, headers },
    );
  }

  return NextResponse.json({ ok: true }, { headers });
}
