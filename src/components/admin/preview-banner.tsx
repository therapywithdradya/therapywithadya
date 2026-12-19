"use client";

import { usePathname } from "next/navigation";

/** Shown on every page while this browser is in preview, so a draft is never mistaken for the live site. */
export function PreviewBanner() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-50 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-amber-300 px-4 py-2 text-center text-sm font-medium text-neutral-950 shadow-[0_-2px_10px_rgba(0,0,0,0.15)]"
    >
      <span>Preview: you are seeing unpublished changes. Visitors still see the live site.</span>
      <a
        href={`/api/admin/preview/exit?path=${encodeURIComponent(pathname || "/")}`}
        target="_top"
        className="rounded-md underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950"
      >
        Exit preview
      </a>
    </div>
  );
}
