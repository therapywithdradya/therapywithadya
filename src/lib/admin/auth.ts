import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "@/lib/env.server";

const COOKIE_NAME = "adya_admin_session";
const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

/** This value was published in the public repository, so it is never accepted. */
const PUBLISHED_PASSWORD = "adya_admin_2026";

/** Null when no safe password is set. Admin login is then switched off. */
function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password && password !== PUBLISHED_PASSWORD ? password : null;
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null;
}

export function verifyAdminPassword(candidate: string): boolean {
  const password = getAdminPassword();
  if (!password) {
    return false;
  }
  // Hashing first gives equal lengths, so the comparison time reveals nothing
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(candidate.trim()), digest(password));
}

/** Includes the password, so changing it signs out every existing admin session. */
function getSigningKey(): string {
  const password = getAdminPassword();
  if (!password) {
    throw new Error("Admin login is not configured. Check: ADMIN_PASSWORD.");
  }
  return `admin-session:${getSupabaseEnv().SUPABASE_SERVICE_ROLE_KEY}:${password}`;
}

/**
 * Creates a cryptographically signed session token.
 */
export function createSignedToken(): string {
  const payload = `admin:${Date.now()}`;
  const hmac = createHmac("sha256", getSigningKey()).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${hmac}`;
}

/**
 * Verifies a signed session token.
 */
export function verifySignedToken(token: string): boolean {
  if (!token || !token.includes(".")) {
    return false;
  }

  const [encodedPayload, receivedHmac] = token.split(".");
  if (!encodedPayload || !receivedHmac) {
    return false;
  }

  try {
    const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const [role, timestampStr] = payload.split(":");
    if (role !== "admin" || !timestampStr) {
      return false;
    }

    const timestamp = parseInt(timestampStr, 10);
    if (isNaN(timestamp)) {
      return false;
    }

    // Check expiration (7 days)
    const ageSeconds = (Date.now() - timestamp) / 1000;
    if (ageSeconds < 0 || ageSeconds > SESSION_MAX_AGE_SECONDS) {
      return false;
    }

    const expectedHmac = createHmac("sha256", getSigningKey()).update(payload).digest("hex");
    const bufA = Buffer.from(receivedHmac, "hex");
    const bufB = Buffer.from(expectedHmac, "hex");

    if (bufA.length !== bufB.length) {
      return false;
    }

    return timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Checks if current request has a valid admin session.
 */
export async function isAuthenticatedAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME);
  if (!sessionCookie || !sessionCookie.value) {
    return false;
  }
  return verifySignedToken(sessionCookie.value);
}

export { COOKIE_NAME, SESSION_MAX_AGE_SECONDS };
