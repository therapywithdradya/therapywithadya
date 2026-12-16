import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { SiteImage } from "@/components/ui/SiteImage";
import { site } from "@/content/site";
import { wash } from "@/lib/section-wash";
import { getSiteContent } from "@/lib/site-content.server";

/** Log in and sign up share this layout: who you are booking with, then the form. */
export async function AuthPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const content = await getSiteContent();
  const portrait = site.home.portrait;

  return (
    <div className={`py-10 md:py-16 ${wash("sage")}`}>
      <Container>
        <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <SiteImage
              src={content.homeSections.portraitUrl || portrait.src}
              alt={content.homeSections.portraitAlt || portrait.alt}
              width={portrait.width}
              height={portrait.height}
              sizes="12rem"
              className="mb-8 hidden size-48 rounded-card object-cover lg:block"
            />
            {/* Not a heading tag: the form inside has the page's h1 */}
            <p className="font-heading text-heading font-semibold tracking-[-0.02em] text-ink">{title}</p>
            <p className="mt-3 max-w-prose text-lead text-muted">{intro}</p>
          </div>
          {/* Holds the space while the form loads, so the page does not jump */}
          <div className="flex min-h-[26rem] justify-center">{children}</div>
        </div>
      </Container>
    </div>
  );
}
