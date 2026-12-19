import { draftMode } from "next/headers";
import { NextResponse } from "next/server";
import { safePreviewPath } from "@/lib/admin/preview-path";

/** Turns preview off, so this browser sees the live site again. Open to anyone: it only removes a cookie. */
export async function GET(request: Request): Promise<Response> {
  (await draftMode()).disable();
  const url = new URL(request.url);
  return NextResponse.redirect(new URL(safePreviewPath(url.searchParams.get("path")), url.origin));
}
