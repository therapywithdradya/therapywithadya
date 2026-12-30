import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { site } from "@/content/site";
import { getEventsAndWorkshops } from "@/lib/content";
import { clockMs, formatEventDateRange } from "@/lib/format";
import { getSiteContent } from "@/lib/site-content.server";
import { splitEvents } from "@/lib/events";
import type { PublicEvent } from "@/types/database";
import { cardTone, type CardTone } from "@/lib/card-tones";
import { wash } from "@/lib/section-wash";
import { rail } from "@/lib/mobile-rail";
import { marketingMetadata } from "@/lib/page-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return marketingMetadata({
    title: c.pagesCopy.events.title || site.pages.events.title,
    description: c.pagesCopy.events.description || site.pages.events.description,
    path: "/events",
    imageUrl: c.seo.shareImageUrl,
  });
}


function kindLabel(kind: PublicEvent["kind"]): string {
  return kind === "workshop" ? "Workshop" : "Event";
}

function EventDateDisplay({ event, textClass }: { event: PublicEvent; textClass: string }) {
  if (!event.starts_at) return null;
  const when = formatEventDateRange(event.starts_at, event.ends_at, site.businessTimezone);
  if (!when.startIso) {
    return <p className={`mt-3 text-sm [overflow-wrap:anywhere] ${textClass}`}>{when.text}</p>;
  }
  return (
    <p className={`mt-3 text-sm [overflow-wrap:anywhere] ${textClass}`}>
      <time dateTime={when.startIso}>{when.startLabel}</time>
      {when.endIso && when.endLabel ? (
        <>
          {" \u2013 "}
          <time dateTime={when.endIso}>{when.endLabel}</time>
        </>
      ) : null}
    </p>
  );
}

function EventCard({ event, tone }: { event: PublicEvent; tone: CardTone }) {
  return (
    <article style={tone.style} className={`flex h-full flex-col rounded-card border shadow-soft overflow-hidden ${tone.card}`}>
      {event.image_path ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.image_path}
          alt={`Photo for "${event.title}"`}
          width={800}
          height={450}
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full object-cover"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        <Badge className={`w-fit ${tone.badge}`}>
          {kindLabel(event.kind)}
        </Badge>
        <h3 className={`mt-3 font-heading text-[clamp(1.15rem,2vw,1.4rem)] [overflow-wrap:anywhere] ${tone.title}`}>
          {event.title}
        </h3>
        <EventDateDisplay event={event} textClass={tone.eyebrow} />
        {event.location ? (
          <p className={`mt-1 text-sm [overflow-wrap:anywhere] ${tone.body}`}>{event.location}</p>
        ) : null}
        <p className={`mt-3 grow text-body [overflow-wrap:anywhere] ${tone.body}`}>
          {event.description}
        </p>
      </div>
    </article>
  );
}

export default async function EventsPage() {
  const [events, content] = await Promise.all([getEventsAndWorkshops(), getSiteContent()]);
  const copy = content.pagesCopy.events;
  const nowMs = clockMs();
  const { topics, upcoming, past: allPast } = splitEvents(events, nowMs);
  const past = allPast.slice(0, 24);
  const hasAny = events.length > 0;
  const hasDated = upcoming.length > 0 || past.length > 0;

  return (
    <>
      <section
        aria-labelledby="events-page-title"
        className={`py-section ${wash("sage")}`}
      >
        <Container>
          <p className="font-heading text-xs font-semibold tracking-[0.18em] text-pink-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1
            id="events-page-title"
            className="mt-3 font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
          >
            {copy.title}
          </h1>
          <p className="mt-4 max-w-[70ch] text-lead text-neutral-600 [overflow-wrap:anywhere]">
            {copy.intro}
          </p>
        </Container>
      </section>

      {!hasAny ? (
        <section
          aria-labelledby="events-none-title"
          className={`py-section ${wash("sky")}`}
        >
          <Container>
            <h2 id="events-none-title" className="font-heading text-heading text-neutral-900 [overflow-wrap:anywhere]">
              {copy.title}
            </h2>
            <p className="mt-6 text-neutral-600">
              No events or workshops are scheduled right now. Check back soon or contact {content.brand.practitionerName} for custom bookings.
            </p>
          </Container>
        </section>
      ) : (
        <>
          {topics.length > 0 ? (
            <section
              aria-labelledby="events-topics-title"
              className={`py-section ${wash("sky")}`}
            >
              <Container>
                <h2 id="events-topics-title" className="font-heading text-heading text-neutral-900 [overflow-wrap:anywhere]">
                  Workshop and seminar topics
                </h2>
                <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2`} role="list">
                  {topics.map((event, idx) => (
                    <li key={event.id} className={`min-w-0 ${rail.item}`}>
                      <EventCard event={event} tone={cardTone(idx, { wash: "sky", override: event.card_tone })} />
                    </li>
                  ))}
                </ul>
              </Container>
            </section>
          ) : null}

          {hasDated ? (
            <section
              aria-labelledby="events-upcoming-title"
              className={`py-section ${wash("sky")}`}
            >
              <Container>
                <SectionHeading
                  id="events-upcoming-title"
                  eyebrow={copy.upcomingEyebrow}
                  title={copy.upcomingTitle}
                />
                {upcoming.length === 0 ? (
                  <p className="mt-6 text-neutral-600">No upcoming events right now.</p>
                ) : (
                  <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2`} role="list">
                    {upcoming.map((event, idx) => (
                      <li key={event.id} className={`min-w-0 ${rail.item}`}>
                        <EventCard event={event} tone={cardTone(idx, { wash: "sky", override: event.card_tone })} />
                      </li>
                    ))}
                  </ul>
                )}
              </Container>
            </section>
          ) : null}

          {past.length > 0 ? (
            <section
              aria-labelledby="events-past-title"
              className={`py-section ${wash("butter")}`}
            >
              <Container>
                <SectionHeading
                  id="events-past-title"
                  eyebrow={copy.pastEyebrow}
                  title={copy.pastTitle}
                />
                <ul className={`mt-8 list-none ${rail.list} md:grid-cols-2 lg:grid-cols-3`} role="list">
                  {past.map((event, idx) => (
                    <li key={event.id} className={`min-w-0 ${rail.item}`}>
                      <EventCard event={event} tone={cardTone(idx, { wash: "butter", offset: 9, override: event.card_tone })} />
                    </li>
                  ))}
                </ul>
              </Container>
            </section>
          ) : null}
        </>
      )}

      <section
        aria-labelledby="events-cta-title"
        className="bg-gradient-to-r from-[#F3E1E4] via-[#F1F5EF] to-[#FCF6F6] py-section border-t border-[#E3D5BC]"
      >
        <Container>
          <SectionHeading
            id="events-cta-title"
            eyebrow={copy.ctaEyebrow}
            title={copy.ctaTitle}
          />
          <p className="mt-4 max-w-[60ch] text-neutral-600 [overflow-wrap:anywhere]">
            {copy.ctaText}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={`/contact`}
              className="inline-flex min-h-11 items-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-xs hover:bg-black transition"
            >
              Enquire about events and workshops
            </Link>
            <Link
              href={`/book`}
              className="inline-flex min-h-11 items-center rounded-button border border-pink-200 bg-white px-6 font-semibold text-pink-700 shadow-xs hover:bg-pink-50 transition"
            >
              {content.brand.bookLabel}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
