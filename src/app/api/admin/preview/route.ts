import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/admin/auth";
import { safePreviewPath } from "@/lib/admin/preview-path";

/**
 * Turns on preview for this browser (Next.js draft mode) and opens the page.
 * Pages then show the unpublished draft with a "Preview" banner.
 */
export async function GET(request: Request): Promise<Response> {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(request.url);
  const path = safePreviewPath(url.searchParams.get("path"));
  (await draftMode()).enable();
  return NextResponse.redirect(new URL(path, url.origin));
}
