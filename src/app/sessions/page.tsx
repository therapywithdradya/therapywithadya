import type { Metadata } from "next";
import Link from "next/link";
import { PolicySummary } from "@/components/policy/PolicySummary";
import { SessionPackages } from "@/components/sessions/session-packages";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getSessions } from "@/lib/content";
import { formatDuration } from "@/lib/format";
import { getSiteContent } from "@/lib/site-content.server";
import { cardTone } from "@/lib/card-tones";
import { wash } from "@/lib/section-wash";
import { site } from "@/content/site";
import { marketingMetadata } from "@/lib/page-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return marketingMetadata({
    title: c.sessionsPage.title || site.pages.sessions.title,
    description: c.sessionsPage.description || site.pages.sessions.description,
    path: "/sessions",
    imageUrl: c.seo.shareImageUrl,
  });
}


export default async function SessionsPage() {
  const [allSessions, content] = await Promise.all([getSessions(), getSiteContent()]);
  const sessions = allSessions.filter((s) => !s.packageSessions);
  const packages = allSessions.filter((s) => s.packageSessions);
  const copy = content.sessionsPage;

  return (
    <>
      <section
        aria-labelledby="sessions-page-title"
        className={`py-section ${wash("sage")}`}
      >
        <Container>
          <p className="font-heading text-xs font-semibold tracking-[0.18em] text-emerald-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1
            id="sessions-page-title"
            className="mt-3 max-w-[70ch] font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
          >
            {copy.title}
          </h1>
          <p className="mt-4 max-w-[70ch] text-lead text-neutral-600 [overflow-wrap:anywhere]">
            {copy.intro}
          </p>

          <ul className="mt-10 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session, idx) => {
              const tone = cardTone(idx, { wash: "sage", override: session.tone });
              return (
                <li key={session.slug} className="min-w-0">
                  <Card style={tone.style} className={`flex h-full flex-col p-6 ${tone.card}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${tone.eyebrow}`}>
                        {session.durationLabel ?? formatDuration(session.durationMinutes)}
                      </span>
                      {session.mode === "online" ? (
                        <Badge className={`shrink-0 ${tone.badge}`}>Online</Badge>
                      ) : null}
                    </div>
                    <h2 className={`mt-3 font-heading text-[clamp(1.25rem,2.2vw,1.5rem)] leading-snug [overflow-wrap:anywhere] ${tone.title}`}>
                      {session.name}
                    </h2>
                    <p className={`mt-3 max-w-[70ch] text-sm leading-relaxed [overflow-wrap:anywhere] ${tone.body}`}>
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
                      {session.whoItFor?.trim() ? (
                        <div className="min-w-0">
                          <dt className={`font-semibold ${tone.label}`}>Who it is for</dt>
                          <dd className={`[overflow-wrap:anywhere] ${tone.body}`}>{session.whoItFor}</dd>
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
                  </Card>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {packages.length > 0 ? (
        <section
          id="packages"
          aria-labelledby="packages-title"
          className={`scroll-mt-24 py-section ${wash("sky")}`}
        >
          <Container>
            <SectionHeading id="packages-title" title={copy.packagesTitle} intro={copy.packagesIntro} />
            <SessionPackages packages={packages} wash="sky" />
          </Container>
        </section>
      ) : null}

      <section
        aria-labelledby="booking-steps-title"
        className={`py-section ${wash("peach")}`}
      >
        <Container>
          <SectionHeading
            id="booking-steps-title"
            eyebrow={copy.bookingStepsEyebrow}
            title={copy.bookingStepsTitle}
            intro={copy.bookingStepsIntro}
          />
          <ol className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {copy.bookingSteps.map((step, index) => {
              const tone = cardTone(index, { wash: "peach", offset: 7 });
              return (
                <li key={step} className="min-w-0">
                  <Card style={tone.style} className={`h-full p-5 ${tone.card}`}>
                    <span className={`font-heading text-xs font-semibold tracking-[0.16em] uppercase ${tone.eyebrow}`}>
                      Step 0{index + 1}
                    </span>
                    <p className={`mt-2 font-medium [overflow-wrap:anywhere] ${tone.title}`}>{step}</p>
                  </Card>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="sessions-policy-title"
        className={`py-section ${wash("lilac")}`}
      >
        <Container>
          <PolicySummary
            headingId="sessions-policy-title"
            policies={content.legalAndSafety.policies}
          />
        </Container>
      </section>
    </>
  );
}
