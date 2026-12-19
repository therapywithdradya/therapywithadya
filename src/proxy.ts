import { clerkMiddleware } from "@clerk/nextjs/server";
import { SIGN_IN_URL, SIGN_UP_URL } from "@/lib/auth-urls";

/**
 * Only accept logins issued to this site, so another subdomain cannot reuse one.
 * Skipped in development, where the port varies.
 */
function getAuthorizedParties(): string[] | undefined {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV !== "production" || !siteUrl || !URL.canParse(siteUrl)) {
    return undefined;
  }
  const { protocol, host, origin } = new URL(siteUrl);
  const otherHost = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
  const previews = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL]
    .filter(Boolean)
    .map((previewHost) => `https://${previewHost}`);
  return [origin, `${protocol}//${otherHost}`, ...previews];
}

/**
 * Makes the Clerk session readable on the server. It protects nothing by itself:
 * each page and API route checks the login where it is needed.
 */
export default clerkMiddleware({
  signInUrl: SIGN_IN_URL,
  signUpUrl: SIGN_UP_URL,
  authorizedParties: getAuthorizedParties(),
});

export const config = {
  matcher: [
    // Only the pages that read the login on the server, plus the login pages themselves.
    // Public pages skip this, so they stay fast and never wait on a Clerk session refresh.
    // Any new page that calls auth() must be added here.
    "/book/:path*",
    "/my-bookings/:path*",
    "/sign-in/:path*",
    "/sign-up/:path*",
    // API routes, except Razorpay webhooks, the cron job and /admin's routes: they have their
    // own secrets or password login and must work even if Clerk is down. Keeping /api/admin out
    // also stops Clerk's sign-in redirect from breaking the editor's preview frame.
    "/api/((?!webhooks|cron|admin).*)",
  ],
};
