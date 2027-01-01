import Link from "next/link";
import { cardTone, type WashName } from "@/lib/card-tones";
import type { PublicSession } from "@/lib/content";
import { formatDuration } from "@/lib/format";

/**
 * Package cards, used on the homepage and /sessions. Wider and shorter than the
 * session cards, with the price beside the details, so a package reads as a
 * different kind of offer and not as another session length.
 */
export function SessionPackages({
  packages,
  wash,
  offset = 0,
  headingLevel: Heading = "h3",
}: {
  packages: PublicSession[];
  /** Wash of the section the cards sit in, so no card takes its colour. */
  wash: WashName;
  offset?: number;
  headingLevel?: "h3" | "h4";
}) {
  return (
    <ul className="mt-8 grid list-none gap-4 p-0 md:gap-6 lg:grid-cols-2">
      {packages.map((item, idx) => {
        const tone = cardTone(idx, { wash, offset, override: item.tone });
        return (
          <li key={item.slug} className="min-w-0">
            <div
              style={tone.style}
              className={`flex h-full flex-col gap-5 rounded-card border p-5 shadow-soft sm:flex-row sm:items-stretch sm:justify-between sm:gap-6 sm:p-6 ${tone.card}`}
            >
              <div className="min-w-0 flex-1">
                <Heading className={`font-heading text-[clamp(1.2rem,2vw,1.45rem)] leading-snug [overflow-wrap:anywhere] ${tone.title}`}>
                  {item.name}
                </Heading>
                <p className={`mt-2 font-semibold ${tone.label}`}>
                  {item.durationLabel ?? `${item.packageSessions} × ${formatDuration(item.durationMinutes)}`}
                </p>
                <p className={`mt-2 text-sm leading-relaxed [overflow-wrap:anywhere] ${tone.body}`}>
                  {item.description}
                </p>
              </div>
              <div
                className={`flex shrink-0 flex-col justify-between gap-4 border-t pt-4 sm:w-44 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 ${tone.divider}`}
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:block">
                  <p className={`text-2xl font-bold ${tone.price}`}>{item.priceLabel}</p>
                  {item.savingLabel ? (
                    <p className={`text-sm font-semibold ${tone.label}`}>{item.savingLabel}</p>
                  ) : null}
                </div>
                <Link
                  href={`/book?session=${encodeURIComponent(item.slug)}`}
                  className={`inline-flex min-h-11 w-full items-center justify-center rounded-button px-4 text-center font-semibold shadow-xs transition ${tone.primaryButton}`}
                >
                  Book package
                  <span className="sr-only">: {item.name}</span>
                </Link>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
