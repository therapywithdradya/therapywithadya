import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { SiteImage } from "@/components/ui/SiteImage";
import { filled, site } from "@/content/site";
import { getSiteContent } from "@/lib/site-content.server";
import { BookingCta } from "@/components/home/booking-cta";
import { cardTone, cardTones, toneOrders } from "@/lib/card-tones";

/** Single feature cards: each a different tone from its section and its neighbours. */
const biographyTone = cardTones.lavender;
const certificationsTone = cardTones.butter;
const approachTone = cardTones.parrot;
import { marketingMetadata } from "@/lib/page-metadata";

export const revalidate = 60;

export const metadata = marketingMetadata({
  title: site.pages.about.title,
  description: site.pages.about.description,
  path: "/about",
});


export default async function AboutPage() {
  const content = await getSiteContent();
  const about = content.aboutPage;
  const paragraphs = about.bioParagraphs.filter((paragraph) => filled(paragraph));
  const portraitSrc = content.homeSections.portraitUrl || site.home.portrait.src;
  const portraitAlt = content.homeSections.portraitAlt || site.home.portrait.alt;
  const qualifications = about.qualifications.filter((item) => filled(item.title));
  const approach = filled(about.approach) ? about.approach.trim() : undefined;
  const intro = content.homeSections.aboutIntro?.trim();
  const professionalWork = about.professionalWork;
  const researchPapers = about.researchPapers;
  const concernsSupported = about.concernsSupported;
  const approaches = about.approaches;
  const clientCount = content.brand.clientCount;

  return (
    <>
      {/* 1. Hero — Beige to Blush Pink */}
      <section
        aria-labelledby="about-page-title"
        className="bg-gradient-to-b from-[#FBF7EF] via-[#FAF0F1] to-[#F7F0E3] py-section"
      >
        <Container className="grid min-w-0 items-center gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="min-w-0">
            <p className="font-heading text-xs font-semibold tracking-[0.18em] text-pink-700 uppercase">
              {content.brand.siteName}
            </p>
            <h1
              id="about-page-title"
              className="mt-3 max-w-[70ch] font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
            >
              {content.brand.practitionerName}
            </h1>
            {intro ? (
              <div className="mt-6 border-l-2 border-pink-400 pl-5 space-y-3 text-lead text-neutral-600 [overflow-wrap:anywhere]">
                {intro.split(/\n\n+/).map((para, i) => (
                  <p key={i}>{para.trim()}</p>
                ))}
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-2.5">
              {about.heroBadges.map((badge) => (
                <Badge key={badge} className="bg-white/90 border-pink-200 text-pink-700">
                  {badge}
                </Badge>
              ))}
              {clientCount > 0 ? (
                <Badge className="bg-emerald-50 border-emerald-200 text-emerald-700">
                  {clientCount.toLocaleString("en-IN")}+ Clients Supported
                </Badge>
              ) : null}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={`/book`}
                className="inline-flex min-h-11 items-center justify-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-xs hover:bg-black transition w-full sm:w-auto"
              >
                {content.brand.bookLabel}
              </Link>
              <Link
                href={`/services`}
                className="inline-flex min-h-11 items-center justify-center rounded-button border border-pink-200 bg-white px-6 font-semibold text-pink-700 shadow-xs hover:bg-pink-50 transition w-full sm:w-auto"
              >
                Explore Services
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm">
            <SiteImage
              src={portraitSrc}
              alt={portraitAlt}
              width={site.home.portrait.width}
              height={site.home.portrait.height}
              sizes="(min-width: 1024px) 22rem, 100vw"
              priority
              className="aspect-[4/5] w-full rounded-[1.25rem] border-4 border-white object-cover shadow-card"
            />
          </div>
        </Container>
      </section>

      {/* 2. Biography — Warm Beige */}
      {paragraphs.length > 0 ? (
        <section
          aria-labelledby="about-biography-title"
          className="bg-gradient-to-b from-[#F7F0E3] to-[#EFE4D0] py-section border-y border-[#E3D5BC]/60"
        >
          <Container>
            <SectionHeading
              id="about-biography-title"
              eyebrow={about.biographyEyebrow}
              title={about.biographyTitle}
              className="mx-auto text-center"
            />
            <Card className={`mx-auto mt-8 max-w-4xl p-6 sm:p-10 ${biographyTone.card}`}>
              <div className={`space-y-4 leading-relaxed ${biographyTone.body}`}>
                {paragraphs.map((paragraph, index) => {
                  if (index === 0) {
                    return (
                      <p
                        key={index}
                        className="font-heading text-lg font-semibold text-neutral-900 [overflow-wrap:anywhere]"
                      >
                        {paragraph}
                      </p>
                    );
                  }
                  if (index === paragraphs.length - 1 && paragraphs.length > 2) {
                    return (
                      <p
                        key={index}
                        className={`border-l-2 pl-4 pt-1 italic text-neutral-800 [overflow-wrap:anywhere] ${biographyTone.accentBorder}`}
                      >
                        {paragraph}
                      </p>
                    );
                  }
                  return (
                    <p key={index} className="[overflow-wrap:anywhere]">
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            </Card>
          </Container>
        </section>
      ) : null}

      {/* 3. Professional Work — Warm Beige */}
      {professionalWork.length > 0 ? (
        <section
          aria-labelledby="about-work-title"
          className="bg-gradient-to-b from-[#F7F0E3] to-[#EFE4D0] py-section"
        >
          <Container>
            <SectionHeading
              id="about-work-title"
              eyebrow={about.workEyebrow}
              title={about.workTitle}
              intro={about.workIntro}
            />
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {professionalWork.map((item, i) => {
                const tone = cardTone(i, toneOrders.onBeige);
                return (
                  <Card key={i} className={`flex h-full flex-col p-6 sm:p-7 ${tone.card}`}>
                    <p className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${tone.eyebrow}`}>
                      {item.eyebrow}
                    </p>
                    <p className={`mt-3 leading-relaxed [overflow-wrap:anywhere] ${tone.body}`}>
                      {item.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 4. Research Papers — Soft Sage Green */}
      {researchPapers.length > 0 ? (
        <section
          aria-labelledby="about-research-title"
          className="bg-gradient-to-b from-[#F1F5EF] to-[#E5ECE1] py-section border-y border-emerald-200/60"
        >
          <Container>
            <SectionHeading
              id="about-research-title"
              eyebrow={about.researchEyebrow}
              title={about.researchTitle}
              intro={about.researchIntro}
            />
            <ul className="mt-8 grid list-none gap-6 p-0 md:grid-cols-3">
              {researchPapers.map((paper, i) => {
                const tone = cardTone(i, toneOrders.onSage);
                return (
                  <li key={i} className="min-w-0">
                    <Card className={`flex h-full flex-col justify-between p-6 ${tone.card}`}>
                      <span className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${tone.eyebrow}`}>
                        Published Study 0{i + 1}
                      </span>
                      <p className={`mt-3 font-heading text-base font-semibold leading-snug [overflow-wrap:anywhere] ${tone.title}`}>
                        {paper}
                      </p>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* 5. Certifications & Concerns Supported — Blush Pink */}
      {concernsSupported.length > 0 || filled(about.certificationsSummary) ? (
        <section
          aria-labelledby="about-certifications-title"
          className="bg-gradient-to-b from-[#FCF6F6] to-[#F6E8EA] py-section"
        >
          <Container>
            <SectionHeading
              id="about-certifications-title"
              eyebrow={about.certificationsEyebrow}
              title={about.certificationsTitle}
            />
            <Card className={`mt-8 p-6 sm:p-8 ${certificationsTone.card}`}>
              <p className="text-lead font-medium text-neutral-900 [overflow-wrap:anywhere]">
                {about.certificationsSummary}
              </p>
              <p className={`mt-3 max-w-[75ch] [overflow-wrap:anywhere] ${certificationsTone.body}`}>
                {about.certificationsPhilosophy}
              </p>
              {concernsSupported.length > 0 ? (
                <div className={`mt-8 border-t pt-6 ${certificationsTone.divider}`}>
                  <h3 className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${certificationsTone.eyebrow}`}>
                    {about.concernsHeading}
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {concernsSupported.map((concern, i) => (
                      <span
                        key={i}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-xs ${certificationsTone.chip}`}
                      >
                        {concern}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
              {filled(about.concernsOutro) ? (
                <div className={`mt-8 border-l-2 pl-4 text-sm italic space-y-1.5 [overflow-wrap:anywhere] ${certificationsTone.accentBorder} ${certificationsTone.body}`}>
                  {about.concernsOutro.split(/\n+/).map((line, i) => (
                    <p key={i}>{line.trim()}</p>
                  ))}
                </div>
              ) : null}
            </Card>
          </Container>
        </section>
      ) : null}

      {/* 6. Approaches — Blush Pink */}
      {approaches.length > 0 ? (
        <section
          aria-labelledby="about-approaches-title"
          className="bg-gradient-to-b from-[#FAF0F1] to-[#F3E1E4] py-section border-y border-[#E3D5BC]"
        >
          <Container>
            <SectionHeading
              id="about-approaches-title"
              eyebrow={about.approachesEyebrow}
              title={about.approachesTitle}
              intro={about.approachesIntro}
              className="mx-auto text-center"
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {approaches.map((app, i) => {
                const tone = cardTone(i, toneOrders.onRose);
                return (
                  <Card key={i} className={`p-5 ${tone.card}`}>
                    <h3 className={`font-heading text-base font-semibold [overflow-wrap:anywhere] ${tone.title}`}>
                      {app.name}
                    </h3>
                    <p className={`mt-2 text-sm [overflow-wrap:anywhere] ${tone.body}`}>{app.desc}</p>
                  </Card>
                );
              })}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 7. Qualifications & Philosophy — Light Beige */}
      {qualifications.length > 0 || approach ? (
        <section
          aria-labelledby="about-qualifications-title"
          className="bg-gradient-to-b from-[#FBF7EF] to-[#F1E6D2] py-section"
        >
          <Container>
            <div className="grid gap-8 lg:grid-cols-2">
              {qualifications.length > 0 ? (
                <div>
                  <SectionHeading
                    id="about-qualifications-title"
                    eyebrow={about.qualificationsEyebrow}
                    title={about.qualificationsTitle}
                  />
                  <ul className="mt-6 grid list-none gap-3 p-0 sm:grid-cols-2">
                    {qualifications.map((item) => (
                      <li
                        key={`${item.title}-${item.issuer ?? ""}`}
                        className="rounded-card border border-[#E3D5BC]/80 bg-white/90 p-4 shadow-soft [overflow-wrap:anywhere]"
                      >
                        <p className="font-heading text-sm font-semibold text-neutral-900">{item.title}</p>
                        {filled(item.subtitle) ? (
                          <p className="mt-1 text-xs font-medium text-pink-700">
                            {item.subtitle.trim()}
                          </p>
                        ) : filled(item.issuer) && item.issuer !== item.title ? (
                          <p className="mt-1 text-xs font-medium text-pink-700">{item.issuer.trim()}</p>
                        ) : null}
                        {filled(item.description) ? (
                          <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                            {item.description.trim()}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {approach ? (
                <div>
                  <SectionHeading
                    id="about-approach-title"
                    eyebrow={about.philosophyEyebrow}
                    title={about.philosophyTitle}
                  />
                  <Card className={`mt-6 p-6 sm:p-8 ${approachTone.card}`}>
                    <p className={`border-l-2 pl-5 leading-relaxed [overflow-wrap:anywhere] ${approachTone.accentBorder} ${approachTone.body}`}>
                      {approach}
                    </p>
                  </Card>
                </div>
              ) : null}
            </div>
          </Container>
        </section>
      ) : null}

      <BookingCta
        headingId="about-booking-title"
        title={content.homeSections.bookingTitle}
        text={content.homeSections.bookingText}
        bookLabel={content.brand.bookLabel}
      />
    </>
  );
}
