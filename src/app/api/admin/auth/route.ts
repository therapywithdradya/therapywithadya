import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createSignedToken,
  isAdminConfigured,
  isAuthenticatedAdmin,
  verifyAdminPassword,
  COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/admin/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_SECONDS = 15 * 60;

export async function GET(): Promise<Response> {
  const isAuth = await isAuthenticatedAdmin();
  return NextResponse.json({ authenticated: isAuth });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      password?: unknown;
      action?: "login" | "logout";
    };

    if (body.action === "logout") {
      const cookieStore = await cookies();
      cookieStore.delete(COOKIE_NAME);
      return NextResponse.json({ success: true, message: "Logged out" });
    }

    if (!isAdminConfigured()) {
      console.error("[Admin] Login is off: set ADMIN_PASSWORD to a new, private value.");
      return NextResponse.json(
        {
          error: "admin_not_configured",
          message: "Admin login is off until a new admin password is set on the server.",
        },
        { status: 503 },
      );
    }

    // Slows down password guessing
    const attempts = await checkRateLimit({
      key: `admin-login:${getClientIp(request)}`,
      limit: MAX_ATTEMPTS,
      windowSeconds: ATTEMPT_WINDOW_SECONDS,
    });
    if (!attempts.allowed) {
      return NextResponse.json(
        {
          error: "rate_limited",
          message: "Too many attempts. Please wait 15 minutes and try again.",
        },
        { status: 429, headers: { "Retry-After": String(attempts.retry_after_seconds) } },
      );
    }

    if (typeof body.password !== "string" || !verifyAdminPassword(body.password)) {
      return NextResponse.json(
        { error: "invalid_password", message: "Incorrect password. Please try again." },
        { status: 401 },
      );
    }

    const token = createSignedToken();
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });

    return NextResponse.json({ success: true, message: "Authentication successful" });
  } catch (err) {
    console.error("[Admin] Login failed:", err);
    return NextResponse.json(
      { error: "server_error", message: "Login is unavailable right now. Please try again shortly." },
      { status: 500 },
    );
  }
}
