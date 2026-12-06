"use client";

import { Pause, Play, Star, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type MarqueeReview = {
  id: string;
  name: string;
  quote: string;
  rating: number | null;
  tone: {
    style: CSSProperties;
    card: string;
    body: string;
    divider: string;
    link: string;
    star: string;
    button: string;
  };
};

/** Reviews longer than this get a "Read full review" button. */
const LONG_QUOTE = 200;

function Stars({ rating, className }: { rating: number; className: string }) {
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return (
    <span role="img" aria-label={`${clamped} out of 5`} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`size-3.5 ${i < clamped ? className : "text-neutral-300/70"}`}
        />
      ))}
    </span>
  );
}

function ReviewCard({
  review,
  onOpen,
}: {
  review: MarqueeReview;
  onOpen: (review: MarqueeReview, trigger: HTMLButtonElement) => void;
}) {
  const { tone } = review;
  return (
    <figure
      style={tone.style}
      className={`flex h-full w-[16.5rem] shrink-0 flex-col rounded-card border p-5 shadow-soft sm:w-[19rem] ${tone.card}`}
    >
      {typeof review.rating === "number" && review.rating > 0 ? (
        <div className="mb-3">
          <Stars rating={review.rating} className={tone.star} />
        </div>
      ) : null}
      <blockquote className="grow">
        <p className={`line-clamp-5 text-sm leading-relaxed [overflow-wrap:anywhere] ${tone.body}`}>
          {review.quote}
        </p>
      </blockquote>
      {review.quote.length > LONG_QUOTE ? (
        <button
          type="button"
          onClick={(event) => onOpen(review, event.currentTarget)}
          className={`mt-3 self-start rounded-md text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${tone.link}`}
        >
          Read full review<span className="sr-only"> from {review.name}</span>
        </button>
      ) : null}
      <figcaption
        className={`mt-4 border-t pt-3 text-sm font-semibold [overflow-wrap:anywhere] ${tone.divider} ${tone.link}`}
      >
        {review.name}
      </figcaption>
    </figure>
  );
}

/**
 * A slowly scrolling row of review cards. Pauses on hover, on keyboard focus,
 * while a review is open, and with the Pause button (WCAG 2.2.2). With reduced
 * motion it becomes a still row the visitor can swipe.
 */
export function ReviewMarquee({
  reviews,
  label = "Client reviews",
}: {
  reviews: MarqueeReview[];
  label?: string;
}) {
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState<MarqueeReview | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  // Open the dialog once its content has rendered, so focus lands on Close.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  if (reviews.length === 0) return null;

  // About 7 seconds per card keeps the pace slow enough to read.
  const duration = `${Math.max(30, reviews.length * 7)}s`;

  const openReview = (review: MarqueeReview, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setOpen(review);
  };

  // Return focus to the button that opened the review (Safari does not focus
  // buttons on click, so the dialog cannot be relied on to do it).
  const closeReview = () => {
    setOpen(null);
    triggerRef.current?.focus();
  };

  const track = (copy: "main" | "clone") => (
    <ul
      className="marquee-copy flex list-none items-stretch gap-4 p-0 pr-4 sm:gap-5 sm:pr-5"
      aria-hidden={copy === "clone" ? true : undefined}
      inert={copy === "clone" ? true : undefined}
    >
      {reviews.map((review) => (
        <li key={`${copy}-${review.id}`} className="flex">
          <ReviewCard review={review} onOpen={openReview} />
        </li>
      ))}
    </ul>
  );

  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="marquee-toggle inline-flex min-h-10 items-center gap-2 rounded-button border border-neutral-900/15 bg-white/80 px-3.5 text-sm font-semibold text-neutral-800 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {paused ? (
            <Play className="size-4" aria-hidden="true" />
          ) : (
            <Pause className="size-4" aria-hidden="true" />
          )}
          {paused ? "Play reviews" : "Pause reviews"}
        </button>
      </div>

      <section
        aria-label={label}
        className="marquee -mx-gutter mt-4"
        data-paused={paused || open !== null ? "true" : undefined}
      >
        <div className="marquee-track py-2" style={{ "--marquee-duration": duration } as CSSProperties}>
          {track("main")}
          {track("clone")}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        onClose={closeReview}
        aria-labelledby="review-dialog-title"
        className="m-auto w-[min(36rem,calc(100%-2rem))] rounded-card border-0 p-0 shadow-card backdrop:bg-neutral-950/50"
      >
        {open ? (
          <div style={open.tone.style} className={`border p-6 sm:p-8 ${open.tone.card}`}>
            <div className="flex items-start justify-between gap-4">
              <h2 id="review-dialog-title" className={`font-heading text-lg font-semibold ${open.tone.link}`}>
                {open.name}
              </h2>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-neutral-900/15 bg-white/70 text-neutral-800 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              >
                <X className="size-5" aria-hidden="true" />
                <span className="sr-only">Close review</span>
              </button>
            </div>
            {typeof open.rating === "number" && open.rating > 0 ? (
              <div className="mt-2">
                <Stars rating={open.rating} className={open.tone.star} />
              </div>
            ) : null}
            <p className={`mt-4 max-h-[60vh] overflow-y-auto leading-relaxed [overflow-wrap:anywhere] ${open.tone.body}`}>
              {open.quote}
            </p>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
