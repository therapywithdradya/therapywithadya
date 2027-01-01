import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { SiteImage } from "@/components/ui/SiteImage";
import { filled, listedSocials, site, socialChannels, wordmark } from "@/content/site";
import {
  getEventsAndWorkshops,
  getGalleryItems,
  getSessions,
  getTestimonials,
} from "@/lib/content";
import { clockMs, formatDuration, formatEventDateRange } from "@/lib/format";
import { getSiteContent } from "@/lib/site-content.server";
import { splitEvents } from "@/lib/events";
import type { PublicEvent } from "@/types/database";
import { BookingCta } from "@/components/home/booking-cta";
import { cardTone } from "@/lib/card-tones";
import { wash } from "@/lib/section-wash";
import { rail } from "@/lib/mobile-rail";
import { SessionPackages } from "@/components/sessions/session-packages";
import { ReviewMarquee } from "@/components/reviews/review-marquee";
import { toMarqueeReviews } from "@/lib/marquee-reviews";
import type { Metadata } from "next";
import { getMetadataBase } from "@/lib/env.public";
import { shareImage } from "@/lib/page-metadata";
import { isVisible, type HomeSectionKey } from "@/lib/site-content-types";
import { Fragment, type ReactNode } from "react";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  const title = c.seo.homeTitle?.trim() || wordmark();
  const description = c.seo.homeDescription?.trim() || site.home.description;
  const image = shareImage(c.seo.shareImageUrl);
  return {
    metadataBase: getMetadataBase(),
    title: { absolute: title },
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: "/",
      siteName: c.brand.siteName?.trim() || wordmark(),
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}

/** The next two events, or two topics when nothing is scheduled. */
function eventsPreview(events: PublicEvent[], nowMs: number): PublicEvent[] {
  const { upcoming, topics } = splitEvents(events, nowMs);
  return (upcoming.length > 0 ? upcoming : topics).slice(0, 2);
}

export default async function HomePage() {
  const [sessions, testimonials, events, gallery, content] = await Promise.all([
    getSessions(),
    getTestimonials(),
    getEventsAndWorkshops(),
    getGalleryItems(),
    getSiteContent(),
  ]);
  const singleSessions = sessions.filter((s) => !s.packageSessions);
  const packages = sessions.filter((s) => s.packageSessions);

  const nowMs = clockMs();
  const approvedReviews = testimonials
    .filter((item) => item.is_approved)
    .sort((left, right) => left.sort_order - right.sort_order)
    .slice(0, 10);
  const upcoming = eventsPreview(events, nowMs);
  const galleryPreview = [...gallery].sort((a, b) => a.sort_order - b.sort_order).slice(0, 6);

  const heroImage = site.home.heroImage;
  const resolvedBrand = content.brand.siteName?.trim() || wordmark();
  const resolvedSupport = content.hero.support ?? site.home.support;
  const resolvedPrimaryLabel = content.hero.primaryCtaLabel?.trim() || content.brand.bookLabel;
  const resolvedSecondaryLabel = content.hero.secondaryCtaLabel?.trim() || "View session options";
  const resolvedImageUrl = content.hero.imageUrl?.trim() || heroImage.src;
  const resolvedImageAlt = content.hero.imageAlt?.trim() || heroImage.alt;

  const portrait = site.home.portrait;
  const aboutPortraitSrc = content.homeSections.portraitUrl || portrait.src;
  const aboutPortraitAlt = content.homeSections.portraitAlt || portrait.alt;
  const aboutIntro = content.homeSections.aboutIntro || site.home.aboutIntro;

  const displayServices = content.services.filter(isVisible);
  const clientCount = content.brand.clientCount;

  const rawEmail = content.contact.email;
  const rawPhone = content.contact.phone;
  const rawWhatsapp = content.contact.whatsapp;
  const rawLocation = content.contact.location;
  const email = filled(rawEmail) ? rawEmail.trim() : undefined;
  const phone = filled(rawPhone) ? rawPhone.trim() : undefined;
  const whatsapp = filled(rawWhatsapp) ? rawWhatsapp.trim() : undefined;
  const location = filled(rawLocation) ? rawLocation.trim() : undefined;
  const socials = content.contact.socials
    ? socialChannels.flatMap((ch) => {
        const href = content.contact.socials[ch.key];
        return filled(href) ? [{ key: ch.key, label: ch.label, href: href.trim() }] : [];
      })
    : listedSocials();
  const waDigits = whatsapp ? whatsapp.replace(/\D/g, "") : "";
  const waUrl =
    whatsapp && whatsapp.startsWith("http")
      ? whatsapp
      : waDigits
        ? `https://wa.me/${waDigits}`
        : undefined;
  const hasContactDetails = Boolean(email || phone || whatsapp || location || socials.length > 0);

  const homeSectionNodes: Record<HomeSectionKey, ReactNode> = {
    about: (
      <>
        {/* 2. ABOUT PREVIEW — peach wash */}
        <section
          aria-labelledby="home-about-title"
          className={`py-section ${wash("peach")}`}
        >
          <Container>
            <SectionHeading
              id="home-about-title"
              eyebrow={content.homeSections.aboutEyebrow || "About"}
              title={content.homeSections.aboutTitle || site.home.aboutTitle}
              className="mx-auto text-center"
            />
            <div className="mx-auto mt-8 grid max-w-4xl items-center gap-8 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
              <SiteImage
                src={aboutPortraitSrc}
                alt={aboutPortraitAlt}
                width={portrait.width}
                height={portrait.height}
                sizes="(min-width: 768px) 16rem, 13rem"
                className="mx-auto aspect-[4/5] w-full max-w-[13rem] rounded-[1.25rem] border-4 border-white object-cover shadow-card md:max-w-none"
              />
              <div className="min-w-0 rounded-2xl border border-[#E3D5BC]/70 bg-[#FDFAF4]/90 p-6 sm:p-8 shadow-soft">
                <div className="border-l-2 border-pink-400 pl-5 space-y-3 text-neutral-600 [overflow-wrap:anywhere]">
                  {aboutIntro.split(/\n\n+/).map((para, i) => (
                    <p key={i}>{para.trim()}</p>
                  ))}
                </div>
                <Link
                  href={`/about`}
                  className="mt-5 inline-flex min-h-11 items-center font-semibold text-pink-700 underline-offset-4 hover:underline"
                >
                  {content.homeSections.aboutLinkLabel || "Read more about me"}
                </Link>
              </div>
            </div>
          </Container>
        </section>
      </>
    ),
    services: (
      <>
        {/* 3. SERVICES OVERVIEW — sky wash */}
        <section
          aria-labelledby="home-services-title"
          className={`py-section ${wash("sky")}`}
        >
          <Container>
            <SectionHeading
              id="home-services-title"
              eyebrow={content.homeSections.servicesEyebrow || "Services"}
              title={content.homeSections.servicesTitle || site.home.servicesTitle}
              intro={content.homeSections.servicesIntro ?? site.home.servicesIntro}
              className="mx-auto text-center"
            />
            {displayServices.length > 0 ? (
              <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2 lg:grid-cols-3`}>
                {displayServices.map((service, idx) => {
                  const theme = cardTone(idx, { wash: "sky", override: service.tone });
                  return (
                    <li key={service.slug} className={`min-w-0 ${rail.item}`}>
                      <div
                        style={theme.style} className={`flex h-full flex-col rounded-card border p-5 shadow-soft sm:p-6 transition hover:shadow-card ${theme.card}`}
                      >
                        <p className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${theme.eyebrow}`}>
                          {service.eyebrow}
                        </p>
                        <h3 className={`mt-2 line-clamp-2 font-heading text-[clamp(1.15rem,2vw,1.4rem)] leading-snug [overflow-wrap:anywhere] ${theme.title}`}>
                          {service.title}
                        </h3>
                        {/* flex-1 sits on the wrapper: on the clamped <p> it stretched the box and showed lines past the ellipsis. */}
                        <div className="flex-1">
                          <p className={`mt-3 line-clamp-4 [overflow-wrap:anywhere] ${theme.body}`}>
                            {service.shortDescription}
                          </p>
                        </div>
                        <div className={`mt-5 border-t pt-3 ${theme.divider}`}>
                          <Link
                            href={`/services#${service.slug}`}
                            className={`inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline [overflow-wrap:anywhere] ${theme.link}`}
                          >
                            View {service.title}
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </Container>
        </section>
      </>
    ),
    sessions: (
      <>
        {/* 4. SESSION OPTIONS — butter wash */}
        <section
          id="sessions"
          aria-labelledby="home-sessions-title"
          className={`py-section ${wash("butter")}`}
        >
          <Container>
            <SectionHeading
              id="home-sessions-title"
              eyebrow={content.homeSections.sessionsEyebrow || "Sessions"}
              title={content.homeSections.sessionsTitle || site.home.sessionsTitle}
              intro={content.homeSections.sessionsIntro ?? site.home.sessionsIntro}
            />
            <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2 lg:grid-cols-3`}>
              {singleSessions.map((session, idx) => {
                const tone = cardTone(idx, { wash: "butter", offset: 5, override: session.tone });
                return (
                  <li key={session.slug} className={`min-w-0 ${rail.item}`}>
                    <div style={tone.style} className={`flex h-full flex-col rounded-card border p-5 shadow-soft sm:p-6 ${tone.card}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${tone.eyebrow}`}>
                          {session.durationLabel ?? formatDuration(session.durationMinutes)}
                        </span>
                        {session.mode === "online" ? (
                          <Badge className={`shrink-0 ${tone.badge}`}>Online</Badge>
                        ) : null}
                      </div>
                      <h3 className={`mt-3 font-heading text-[clamp(1.2rem,2vw,1.45rem)] leading-snug [overflow-wrap:anywhere] ${tone.title}`}>
                        {session.name}
                      </h3>
                      <p className={`mt-3 line-clamp-3 [overflow-wrap:anywhere] ${tone.body}`}>
                        {session.description}
                      </p>
                      <dl className={`mt-5 flex-1 space-y-3 border-t pt-4 text-sm ${tone.divider}`}>
                        <div className="min-w-0">
                          <dt className={`font-semibold ${tone.label}`}>Duration</dt>
                          <dd className={tone.body}>
                            {session.durationLabel ?? formatDuration(session.durationMinutes)}
                          </dd>
                        </div>
                        {session.approaches?.trim() ? (
                          <div className="min-w-0">
                            <dt className={`font-semibold ${tone.label}`}>Approaches may include</dt>
                            <dd className={`[overflow-wrap:anywhere] ${tone.body}`}>{session.approaches}</dd>
                          </div>
                        ) : null}
                      </dl>
                      <div className={`mt-6 border-t pt-5 ${tone.divider}`}>
                        {session.priceLabel ? (
                          <p className={`text-xl font-bold [overflow-wrap:anywhere] ${tone.price}`}>
                            {session.priceLabel}
                          </p>
                        ) : null}
                        <Link
                          href={`/book?session=${encodeURIComponent(session.slug)}`}
                          className={`mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-button px-4 font-semibold shadow-xs transition ${tone.primaryButton}`}
                        >
                          Book this session
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {packages.length > 0 ? (
              <div className="mt-12">
                <h3 className="font-heading text-[clamp(1.5rem,3vw,2rem)] leading-tight text-ink">
                  {content.sessionsPage.packagesTitle}
                </h3>
                <p className="mt-3 max-w-2xl text-muted [overflow-wrap:anywhere]">
                  {content.sessionsPage.packagesIntro}
                </p>
                <SessionPackages packages={packages} wash="butter" offset={2} headingLevel="h4" />
              </div>
            ) : null}
            <Link
              href={`/sessions`}
              className="mt-8 inline-flex min-h-11 items-center font-semibold text-emerald-800 underline-offset-4 hover:underline"
            >
              {content.homeSections.sessionsLinkLabel || "View full session details"}
            </Link>
          </Container>
        </section>
      </>
    ),
    bookingCta: (
      <>
        {/* 5. BOOKING CTA — Black */}
        <BookingCta
          title={content.homeSections.bookingTitle}
          text={content.homeSections.bookingText}
          bookLabel={content.brand.bookLabel}
        />
      </>
    ),
    reviews: (
      <>
        {/* 6. REVIEWS PREVIEW — lilac wash */}
        {approvedReviews.length > 0 ? (
          <section
            aria-labelledby="home-reviews-title"
            className={`py-section ${wash("lilac")}`}
          >
            <Container>
              <SectionHeading
                id="home-reviews-title"
                eyebrow={content.homeSections.reviewsEyebrow || "Reviews"}
                title={content.homeSections.reviewsTitle || site.home.reviewsTitle}
                intro={content.homeSections.reviewsIntro ?? site.home.reviewsIntro}
              />
              {clientCount > 0 ? (
                <p className="mt-4 font-medium text-pink-700">
                  Over {clientCount.toLocaleString("en-IN")}+ clients supported
                </p>
              ) : null}
              <div className="mt-6">
                <ReviewMarquee
                  label={content.homeSections.reviewsTitle || site.home.reviewsTitle}
                  reviews={toMarqueeReviews(approvedReviews, { wash: "lilac", offset: 10 })}
                />
              </div>
              <Link
                href={`/reviews`}
                className="mt-8 inline-flex min-h-11 items-center font-semibold text-pink-700 underline-offset-4 hover:underline"
              >
                {content.homeSections.reviewsLinkLabel || "Read reviews"}
              </Link>
            </Container>
          </section>
        ) : null}
      </>
    ),
    events: (
      <>
        {/* 7. EVENTS PREVIEW — peach wash */}
        <section
          aria-labelledby="home-events-title"
          className={`py-section ${wash("peach")}`}
        >
          <Container>
            <SectionHeading
              id="home-events-title"
              eyebrow={content.homeSections.eventsEyebrow || "Events"}
              title={content.homeSections.eventsTitle || site.home.eventsTitle}
            />
            {upcoming.length === 0 ? (
              <p className="mt-6 text-neutral-600">
                {content.homeSections.eventsEmpty ?? site.home.eventsEmpty}
              </p>
            ) : (
              <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2`}>
                {upcoming.map((event, idx) => {
                  const tone = cardTone(idx, { wash: "peach", offset: 14, override: event.card_tone });
                  const when = event.starts_at
                    ? formatEventDateRange(event.starts_at, event.ends_at, site.businessTimezone)
                    : null;
                  return (
                    <li key={event.id} className={`min-w-0 ${rail.item}`}>
                      <div style={tone.style} className={`h-full rounded-card border p-5 shadow-soft sm:p-6 ${tone.card}`}>
                        <Badge className={tone.badge}>
                          {event.kind === "workshop" ? "Workshop" : "Event"}
                        </Badge>
                        <h3 className={`mt-3 line-clamp-2 font-heading text-[clamp(1.15rem,2vw,1.4rem)] [overflow-wrap:anywhere] ${tone.title}`}>
                          {event.title}
                        </h3>
                        {when?.startIso ? (
                          <p className={`mt-3 [overflow-wrap:anywhere] ${tone.body}`}>
                            <time dateTime={when.startIso}>{when.startLabel}</time>
                            {when.endIso && when.endLabel ? (
                              <>
                                {" - "}
                                <time dateTime={when.endIso}>{when.endLabel}</time>
                              </>
                            ) : null}
                          </p>
                        ) : (
                          <p className={`mt-3 line-clamp-3 [overflow-wrap:anywhere] ${tone.body}`}>{event.description}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <Link
              href={`/events`}
              className="mt-8 inline-flex min-h-11 items-center font-semibold text-pink-700 underline-offset-4 hover:underline"
            >
              {content.homeSections.eventsLinkLabel || "View events and workshops"}
            </Link>
          </Container>
        </section>
      </>
    ),
    gallery: (
      <>
        {/* 8. GALLERY PREVIEW — blush wash */}
        <section
          aria-labelledby="home-gallery-title"
          className={`py-section ${wash("blush")}`}
        >
          <Container>
            <SectionHeading
              id="home-gallery-title"
              eyebrow={content.homeSections.galleryEyebrow || "Gallery"}
              title={content.homeSections.galleryTitle || site.home.galleryTitle}
            />
            {galleryPreview.length === 0 ? (
              <p className="mt-6 text-neutral-600">
                {content.homeSections.galleryEmpty ?? site.home.galleryEmpty}
              </p>
            ) : (
              <ul className="mt-8 grid list-none grid-cols-2 gap-3 p-0 sm:gap-4 lg:grid-cols-3">
                {galleryPreview.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <Link href={`/gallery`} className="block rounded-[1.25rem]">
                      <SiteImage
                        src={item.image_path}
                        alt={item.alt_text}
                        width={1200}
                        height={800}
                        sizes="(min-width: 1024px) 22rem, 50vw"
                        className="aspect-[3/2] w-full rounded-[1.25rem] border-2 border-white object-cover shadow-soft"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={`/gallery`}
              className="mt-8 inline-flex min-h-11 items-center font-semibold text-pink-700 underline-offset-4 hover:underline"
            >
              {content.homeSections.galleryLinkLabel || "View the gallery"}
            </Link>
          </Container>
        </section>
      </>
    ),
    contact: (
      <>
        {/* 9. CONTACT SECTION — sky wash */}
        <section
          aria-labelledby="home-contact-title"
          className={`py-section ${wash("sky")}`}
        >
          <Container>
            <SectionHeading
              id="home-contact-title"
              eyebrow={content.homeSections.contactEyebrow || "Contact"}
              title={content.homeSections.contactTitle || site.home.contactTitle}
              intro={content.homeSections.contactIntro ?? site.home.contactIntro}
            />
            {hasContactDetails ? (
              <ul className="mt-6 max-w-xl list-none space-y-2 p-0">
                {email ? (
                  <li>
                    <a
                      href={`mailto:${email}`}
                      className="inline-flex min-h-11 items-center gap-2 text-neutral-700 underline-offset-4 hover:text-pink-700 hover:underline"
                    >
                      <Mail className="size-5 shrink-0 text-pink-600" aria-hidden="true" />
                      <span>{email}</span>
                    </a>
                  </li>
                ) : null}
                {phone ? (
                  <li>
                    <a
                      href={`tel:${phone.replace(/\s+/g, "")}`}
                      className="inline-flex min-h-11 items-center gap-2 text-neutral-700 underline-offset-4 hover:text-pink-700 hover:underline"
                    >
                      <Phone className="size-5 shrink-0 text-pink-600" aria-hidden="true" />
                      <span>{phone}</span>
                    </a>
                  </li>
                ) : null}
                {waUrl ? (
                  <li>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 text-neutral-700 underline-offset-4 hover:text-pink-700 hover:underline"
                    >
                      <span>WhatsApp ({whatsapp})</span>
                    </a>
                  </li>
                ) : null}
                {location ? (
                  <li className="flex min-h-11 items-center gap-2 text-neutral-700 [overflow-wrap:anywhere]">
                    <MapPin className="size-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    <span>{location}</span>
                  </li>
                ) : null}
                {socials.length > 0 ? (
                  <li>
                    <ul className="list-none space-y-1 p-0">
                      {socials.map((item) => (
                        <li key={item.key}>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 text-pink-700 underline-offset-4 hover:underline"
                          >
                            {item.label}
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : null}
              </ul>
            ) : null}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={`/contact`}
                className="inline-flex min-h-11 items-center justify-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-xs hover:bg-black transition w-full sm:w-auto"
              >
                Contact page
              </Link>
              <Link
                href={`/book`}
                className="inline-flex min-h-11 items-center justify-center rounded-button border border-pink-200 bg-white px-6 font-semibold text-pink-700 shadow-xs hover:bg-pink-50 transition w-full sm:w-auto"
              >
                {content.brand.bookLabel}
              </Link>
            </div>
          </Container>
        </section>
      </>
    ),
  };

  return (
    <>
      {/* 1. HERO — sage wash */}
      <section
        aria-labelledby="home-hero-title"
        className={`relative overflow-hidden py-10 sm:py-20 lg:py-24 ${wash("sage")}`}
      >
        <Container className="grid min-w-0 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <p className="max-w-full font-heading text-xs sm:text-sm font-semibold tracking-[0.18em] text-pink-700 uppercase [overflow-wrap:anywhere]">
              {resolvedBrand}
            </p>
            <h1
              id="home-hero-title"
              className="mt-3.5 font-heading text-[clamp(1.5rem,1rem+2.6vw,2.85rem)] font-medium leading-[1.22] tracking-tight text-neutral-900 [overflow-wrap:anywhere]"
            >
              {content.hero.tagline}
            </h1>
            <p className="mt-4 max-w-xl text-[0.9375rem] sm:text-lg leading-relaxed text-neutral-600 [overflow-wrap:anywhere]">
              {resolvedSupport}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-3">
              <Link
                href={`/book`}
                className="inline-flex min-h-11 sm:min-h-12 items-center justify-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-soft hover:bg-black transition w-full sm:w-auto"
              >
                {resolvedPrimaryLabel}
              </Link>
              <Link
                href={`/sessions`}
                className="inline-flex min-h-11 sm:min-h-12 items-center justify-center rounded-button border border-pink-200 bg-[#FBF7EF] px-6 font-semibold text-pink-700 shadow-xs hover:bg-white hover:border-pink-300 transition w-full sm:w-auto"
              >
                {resolvedSecondaryLabel}
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-center lg:justify-end">
            <div className="relative w-full">
              <div
                className="absolute -inset-2 rounded-[1.75rem] bg-gradient-to-tr from-pink-200/50 via-[#F3EADB]/60 to-pink-100/50 blur-lg pointer-events-none"
                aria-hidden="true"
              />
              <SiteImage
                src={resolvedImageUrl}
                alt={resolvedImageAlt}
                width={heroImage.width}
                height={heroImage.height}
                sizes="(min-width: 1024px) 36rem, 100vw"
                priority
                className="relative aspect-[16/10] sm:aspect-[16/11] lg:aspect-[4/3] w-full rounded-[1.5rem] border-4 border-white/90 object-cover shadow-card"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Sections 2–9: order and visibility come from the admin's homepage layout settings. */}
      {content.layout.home
        .filter((section) => section.visible)
        .map((section) => (
          <Fragment key={section.key}>{homeSectionNodes[section.key]}</Fragment>
        ))}
    </>
  );
}
