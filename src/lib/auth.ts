import "server-only";

import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store" };

/** The logged-in Clerk user, read from the verified session. Never from request data. */
export async function getUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

export function unauthorized(): Response {
  return NextResponse.json(
    {
      error: "unauthorized",
      message: "You are not logged in. Refresh the page to log in and continue.",
    },
    { status: 401, headers },
  );
}

/**
 * Returns an error response unless the logged-in user owns the booking.
 * Bookings made before login existed have no owner, so their private link is enough.
 */
export async function denyUnlessOwner(
  ownerUserId: string | null | undefined,
): Promise<Response | null> {
  if (!ownerUserId) {
    return null;
  }
  const userId = await getUserId();
  if (!userId) {
    return unauthorized();
  }
  if (userId !== ownerUserId) {
    // Same answer as an unknown link, so it does not reveal that the booking exists
    return NextResponse.json(
      { error: "not_found", message: "Booking not found or link has expired" },
      { status: 404, headers },
    );
  }
  return null;
}
