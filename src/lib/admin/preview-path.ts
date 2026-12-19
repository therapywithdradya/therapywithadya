/** Only paths on this site, so a preview redirect can never send someone elsewhere. */
export function safePreviewPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/";
  }
  return raw;
}
