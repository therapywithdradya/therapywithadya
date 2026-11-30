import Link from "next/link";
import { Container } from "@/components/ui/container";
import { site } from "@/content/site";

const BASE = "/tempPages/design-6";

export function Design6BookingCta({
  headingId = "design6-booking-title",
  title,
  text,
  bookLabel,
}: {
  headingId?: string;
  title?: string;
  text?: string;
  bookLabel?: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className="scroll-mt-48 bg-neutral-950 py-section text-neutral-200 border-y border-neutral-800"
    >
      <Container className="max-w-3xl text-center">
        <h2
          id={headingId}
          className="font-heading text-heading text-white [overflow-wrap:anywhere]"
        >
          {title || site.home.bookingTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lead text-neutral-300 [overflow-wrap:anywhere]">
          {text ?? site.home.bookingText}
        </p>
        <Link
          href={`${BASE}/book`}
          className="mt-8 inline-flex min-h-12 max-w-full items-center justify-center rounded-button bg-pink-300 px-6 font-semibold text-neutral-950 shadow-soft [overflow-wrap:anywhere] hover:bg-pink-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-300 transition"
        >
          {bookLabel || site.bookLabel}
        </Link>
      </Container>
    </section>
  );
}
