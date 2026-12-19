import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getTestimonials } from "@/lib/content";
import { getSiteContent } from "@/lib/site-content.server";
import { wash } from "@/lib/section-wash";
import { ReviewMarquee } from "@/components/reviews/review-marquee";
import { toMarqueeReviews } from "@/lib/marquee-reviews";
import { site } from "@/content/site";
import { marketingMetadata } from "@/lib/page-metadata";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return marketingMetadata({
    title: c.pagesCopy.reviews.title || site.pages.reviews.title,
    description: c.pagesCopy.reviews.description || site.pages.reviews.description,
    path: "/reviews",
    imageUrl: c.seo.shareImageUrl,
  });
}


export default async function ReviewsPage() {
  const [all, content] = await Promise.all([getTestimonials(), getSiteContent()]);
  const copy = content.pagesCopy.reviews;
  const approved = all
    .filter((item) => item.is_approved)
    .sort((a, b) => a.sort_order - b.sort_order);
  const clientCount = content.brand.clientCount;

  return (
    <>
      <section
        aria-labelledby="reviews-page-title"
        className={`py-section ${wash("sage")}`}
      >
        <Container>
          <p className="font-heading text-xs font-semibold tracking-[0.18em] text-pink-700 uppercase">
            {copy.eyebrow}
          </p>
          <h1
            id="reviews-page-title"
            className="mt-3 font-heading text-display text-neutral-900 [overflow-wrap:anywhere]"
          >
            {copy.title}
          </h1>
          <p className="mt-4 max-w-[70ch] text-lead text-neutral-600 [overflow-wrap:anywhere]">
            {copy.intro}
          </p>
          {clientCount > 0 ? (
            <p className="mt-4 font-medium text-pink-700">
              Over {clientCount.toLocaleString("en-IN")}+ clients supported
            </p>
          ) : null}
        </Container>
      </section>

      {approved.length === 0 ? (
        <section
          aria-labelledby="reviews-empty-title"
          className={`py-section ${wash("sky")}`}
        >
          <Container>
            <h2
              id="reviews-empty-title"
              className="font-heading text-heading text-neutral-900 [overflow-wrap:anywhere]"
            >
              {copy.listEyebrow}
            </h2>
            <p className="mt-6 text-neutral-600">
              No reviews are published yet. Be the first to book a session.
            </p>
            <div className="mt-8">
              <Link
                href={`/book`}
                className="inline-flex min-h-11 items-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-xs hover:bg-black transition"
              >
                {content.brand.bookLabel}
              </Link>
            </div>
          </Container>
        </section>
      ) : (
        <section
          aria-labelledby="reviews-list-title"
          className={`py-section ${wash("sky")}`}
        >
          <Container>
            <SectionHeading
              id="reviews-list-title"
              eyebrow={copy.listEyebrow}
              title={copy.listTitle}
            />
            <div className="mt-6">
              <ReviewMarquee
                label={copy.listTitle || "Client reviews"}
                reviews={toMarqueeReviews(approved, { wash: "sky" })}
              />
            </div>
          </Container>
        </section>
      )}

      <section
        aria-labelledby="reviews-cta-title"
        className="bg-gradient-to-r from-[#F7F0E3] via-[#F1F5EF] to-[#F3E1E4] py-section"
      >
        <Container>
          <h2
            id="reviews-cta-title"
            className="font-heading text-heading text-neutral-900 [overflow-wrap:anywhere]"
          >
            {copy.ctaTitle}
          </h2>
          <p className="mt-4 max-w-[60ch] text-neutral-600 [overflow-wrap:anywhere]">
            {copy.ctaText}
          </p>
          <div className="mt-8">
            <Link
              href={`/book`}
              className="inline-flex min-h-11 items-center rounded-button bg-neutral-900 px-6 font-semibold text-white shadow-xs hover:bg-black transition"
            >
              {content.brand.bookLabel}
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
