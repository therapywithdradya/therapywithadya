import type { CSSProperties } from "react";
import { getSiteContent } from "@/lib/site-content.server";
import { Design6Header } from "./components/design6-header";
import { Design6Footer } from "./components/design6-footer";
import { design6ColorScales } from "./components/design6-theme";

const design6Tokens = {
  ...design6ColorScales,
  "--background": "#FAF6EE",
  "--surface": "#F8ECEE",
  "--ink": "#171717",
  "--muted": "#525252",
  "--primary": "#171717",
  "--primary-hover": "#000000",
  "--on-primary": "#FFFFFF",
  "--accent": "#476345",
  "--border": "#E3D5BC",
  "--focus-ring": "#A9596B",
  "--success": "#476345",
  "--error": "#B91C1C",
  "--elevation-soft": "0 2px 14px rgb(23 23 23 / 0.06)",
  "--elevation-card": "0 8px 28px rgb(23 23 23 / 0.09)",
  "--elevation-nav": "0 2px 12px rgb(23 23 23 / 0.07)",
} as CSSProperties;

export default async function Design6Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getSiteContent();

  return (
    <div
      id="design-6-root"
      style={design6Tokens}
      className="flex min-h-screen flex-col bg-[#FAF6EE] text-[#171717] font-sans antialiased selection:bg-pink-100 selection:text-pink-900"
    >
      <Design6Header
        siteName={content.brand.siteName}
        bookLabel={content.brand.bookLabel}
      />
      <div className="flex-1">{children}</div>
      <Design6Footer content={content} />
    </div>
  );
}
