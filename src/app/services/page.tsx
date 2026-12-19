import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { getSiteContent } from "@/lib/site-content.server";
import { BookingCta } from "@/components/home/booking-cta";
import { cardTone } from "@/lib/card-tones";
import { wash } from "@/lib/section-wash";
import { site } from "@/content/site";
import { marketingMetadata } from "@/lib/page-metadata";
import { isVisible } from "@/lib/site-content-types";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return marketingMetadata({
    title: c.servicesPage.title || site.pages.services.title,
    description: c.servicesPage.description || site.pages.services.description,
    path: "/services",
    imageUrl: c.seo.shareImageUrl,
  });
}


function mapServiceHref(href?: string): string {
  if (!href) return `/contact`;
  if (href.startsWith("/")) return href;
  return href;
}

export default async function ServicesPage() {
  const content = await getSiteContent();
  const services = content.services.filter(isVisible);
  const copy = content.servicesPage;

  return (
    <>
      <section
        aria-labelledby="services-page-title"
        className={`py-section ${wash("sage")}`}
      >
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h1
              id="services-page-title"
              className="font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
            >
              {copy.title || "Services"}
            </h1>
            <h2
              id="services-offerings-title"
              className="mt-3 font-heading text-heading text-pink-700"
            >
              {copy.offeringsTitle || "What I Offer"}
            </h2>
            <p className="mt-4 text-lead text-neutral-600 [overflow-wrap:anywhere]">
              {copy.offeringsIntro || copy.intro}
            </p>
          </div>

          {services.length > 0 ? (
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              {services.map((service, idx) => {
                const theme = cardTone(idx, { wash: "sage", override: service.tone });
                return (
                <section
                  key={service.slug}
                  id={service.slug}
                  aria-labelledby={`service-${service.slug}`}
                  className="scroll-mt-28 flex"
                >
                  <Card
                    style={theme.style} className={`flex h-full w-full flex-col p-6 sm:p-8 ${theme.card}`}
                  >
                    <p className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${theme.eyebrow}`}>
                      {service.eyebrow}
                    </p>
                    <h2
                      id={`service-${service.slug}`}
                      className={`mt-2 font-heading text-[clamp(1.3rem,2.4vw,1.7rem)] leading-snug [overflow-wrap:anywhere] ${theme.title}`}
                    >
                      {service.title}
                    </h2>
                    {service.hook ? (
                      <p className={`mt-4 rounded-lg border border-l-4 px-4 py-3 text-sm font-medium italic [overflow-wrap:anywhere] ${theme.companion.callout} ${theme.title}`}>
                        {service.hook}
                      </p>
                    ) : null}
                    <div className={`mt-4 space-y-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${theme.body}`}>
                      {service.longDescription.split(/\n\n+/).map((para, i) => (
                        <p key={i} className="whitespace-pre-line">{para.trim()}</p>
                      ))}
                    </div>
                    {service.approaches?.trim() ? (
                      <div className="mt-4">
                        <h3 className={`text-xs font-semibold tracking-wider uppercase ${theme.companion.chipLabel}`}>
                          Approaches may include
                        </h3>
                        <p className={`mt-1.5 text-sm font-medium [overflow-wrap:anywhere] ${theme.title}`}>
                          {service.approaches}
                        </p>
                      </div>
                    ) : null}

                    {service.highlights && service.highlights.length > 0 ? (
                      <div className={`mt-5 flex-1 space-y-4 border-t pt-5 ${theme.divider}`}>
                        {service.topicsHeading ? (
                          <h3 className={`font-heading text-xs font-bold tracking-wider uppercase ${theme.title}`}>
                            {service.topicsHeading}
                          </h3>
                        ) : null}
                        <div>
                          <h4 className={`text-xs font-semibold tracking-wider uppercase ${theme.companion.chipLabel}`}>
                            {service.highlightsTitle ?? "Focus areas"}
                          </h4>
                          <ul className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                            {service.highlights.map((item) => (
                              <li
                                key={item}
                                className={`rounded-full border px-3 py-1 text-xs font-medium ${theme.companion.chip}`}
                              >
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {service.secondaryHighlights && service.secondaryHighlights.length > 0 ? (
                          <div>
                            <h4 className={`text-xs font-semibold tracking-wider uppercase ${theme.companion.chipAltLabel}`}>
                              {service.secondaryHighlightsTitle}
                            </h4>
                            <ul className="mt-2.5 flex list-none flex-wrap gap-2 p-0">
                              {service.secondaryHighlights.map((item) => (
                                <li
                                  key={item}
                                  className={`rounded-full border px-3 py-1 text-xs font-medium ${theme.companion.chipAlt}`}
                                >
                                  {item}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className={`mt-6 border-t pt-5 ${theme.divider}`}>
                      {service.metaNote ? (
                        <p className={`whitespace-pre-line text-sm font-medium [overflow-wrap:anywhere] ${theme.title}`}>
                          {service.metaNote}
                        </p>
                      ) : null}
                      {service.href ? (
                        <div className={service.metaNote ? "mt-4" : ""}>
                          <Link
                            href={mapServiceHref(service.href)}
                            className={`inline-flex min-h-11 items-center justify-center rounded-button border px-5 text-sm font-semibold shadow-xs transition w-full sm:w-auto ${theme.button}`}
                          >
                            {service.linkLabel ?? `View ${service.title}`}
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  </Card>
                </section>
                );
              })}
            </div>
          ) : (
            <p className="mt-6 max-w-[70ch] text-neutral-600 [overflow-wrap:anywhere]">
              Service outlines will be listed here when they are published.
            </p>
          )}
        </Container>
      </section>

      <BookingCta
        headingId="services-booking-title"
        title={content.homeSections.bookingTitle}
        text={content.homeSections.bookingText}
        bookLabel={content.brand.bookLabel}
      />
    </>
  );
}
