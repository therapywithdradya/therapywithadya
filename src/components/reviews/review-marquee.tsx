"use client";

import { Star, X } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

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

/** Auto-scroll speed in pixels per second: slow enough to read. */
const SPEED = 28;

/** Idle time after the visitor lets go before the drift starts again. */
const RESUME_AFTER_MS = 3500;

/**
 * Reviews that drift slowly sideways on their own. The moment a visitor
 * takes over (swipe, sideways wheel or trackpad, scrollbar drag, a click, or
 * keyboard focus) the drift stops and the row becomes an ordinary
 * horizontally scrollable list. After 3.5 s without interaction it starts
 * drifting again from where the visitor left it, unless the mouse is still
 * over it, keyboard focus is inside it or a review is open. Hovering with a
 * mouse pauses the drift.
 *
 * The drift moves the real scroll position (not a CSS transform), so the
 * visitor picks up exactly where it was. A duplicate copy makes the loop
 * seamless; it is removed while stopped, keeping the same position.
 * With reduced motion the row is always a still, scrollable list.
 */
export function ReviewMarquee({
  reviews,
  label = "Client reviews",
}: {
  reviews: MarqueeReview[];
  label?: string;
}) {
  const [stopped, setStopped] = useState(false);
  const [open, setOpen] = useState<MarqueeReview | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollerRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLUListElement>(null);
  const cloneRef = useRef<HTMLUListElement>(null);
  const hovering = useRef(false);
  const restoreTo = useRef<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const reducedMotion = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open the dialog once its content has rendered, so focus lands on Close.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
  }, [open]);

  // Reduced motion: no drift at all.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reducedMotion.current = true;
      setStopped(true);
    }
    return () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  // The drift: advance the scroll position each frame while visible, not
  // hovered and no review is open; wrap by one copy's width.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (stopped || !scroller) return;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    observer.observe(scroller);

    let position = scroller.scrollLeft;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const loop = (cloneRef.current?.offsetLeft ?? 0) - (mainRef.current?.offsetLeft ?? 0);
      if (visible && !hovering.current && !dialogRef.current?.open && loop > 0) {
        position += SPEED * dt;
        if (position >= loop) position -= loop;
        scroller.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stopped]);

  // After the duplicate copy is removed, keep the visitor in the same place.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (stopped && scroller && restoreTo.current !== null) {
      scroller.scrollLeft = restoreTo.current;
      restoreTo.current = null;
    }
  }, [stopped]);

  if (reviews.length === 0) return null;

  /**
   * Start the drift again once the visitor has left the row alone for a
   * while. Checks again later if they are still hovering, have keyboard
   * focus inside it, or have a review open.
   */
  const scheduleResume = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    if (reducedMotion.current) return;
    resumeTimer.current = setTimeout(() => {
      const scroller = scrollerRef.current;
      const busy =
        hovering.current ||
        dialogRef.current?.open ||
        (scroller?.matches(":focus-visible, :has(:focus-visible)") ?? false);
      if (busy) scheduleResume();
      else setStopped(false);
    }, RESUME_AFTER_MS);
  };

  /** Hand control to the visitor: stop drifting, drop the duplicate copy. */
  const takeOver = () => {
    if (!stopped) {
      const scroller = scrollerRef.current;
      const loop = (cloneRef.current?.offsetLeft ?? 0) - (mainRef.current?.offsetLeft ?? 0);
      if (scroller && loop > 0) restoreTo.current = scroller.scrollLeft % loop;
      setStopped(true);
    }
    scheduleResume();
  };

  const openReview = (review: MarqueeReview, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setOpen(review);
  };

  // Return focus to the button that opened the review (Safari does not focus
  // buttons on click, so the dialog cannot be relied on to do it).
  const closeReview = () => {
    setOpen(null);
    triggerRef.current?.focus();
    if (stopped) scheduleResume();
  };

  const track = (copy: "main" | "clone") => (
    <ul
      ref={copy === "main" ? mainRef : cloneRef}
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
      <section
        ref={scrollerRef}
        aria-label={`${label}. Scroll sideways to browse.`}
        tabIndex={0}
        className="marquee relative -mx-gutter focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        data-stopped={stopped ? "true" : undefined}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
          if (stopped) scheduleResume();
        }}
        onScroll={() => {
          // Ignore the drift's own scrolling; manual scrolling resets the wait.
          if (stopped) scheduleResume();
        }}
        onBlur={() => {
          if (stopped) scheduleResume();
        }}
        onPointerDown={takeOver}
        onFocus={takeOver}
        onKeyDown={takeOver}
        onWheel={(e) => {
          if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeOver();
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = t ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchMove={(e) => {
          const t = e.touches[0];
          const start = touchStart.current;
          if (!t || !start) return;
          const dx = Math.abs(t.clientX - start.x);
          const dy = Math.abs(t.clientY - start.y);
          // A sideways swipe takes over; scrolling the page past it does not.
          if (dx > 8 && dx > dy) takeOver();
        }}
      >
        <div className="flex w-max px-gutter py-2">
          {track("main")}
          {stopped ? null : track("clone")}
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
