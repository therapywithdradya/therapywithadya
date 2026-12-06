/**
 * Card rails for phones: below `md` (768px) a card grid becomes a row the
 * visitor swipes sideways, with the next card peeking in at the edge so it is
 * clear there is more. From `md` up it is an ordinary grid (add the column
 * classes alongside, e.g. `md:grid-cols-2 lg:grid-cols-3`).
 *
 * The list bleeds to the screen edges (-mx-gutter) and snaps each card to the
 * page gutter. Cards stay in the tab order, and the browser scrolls a focused
 * card into view, so keyboard users can reach every card.
 */
export const rail = {
  list: "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain -mx-gutter px-gutter scroll-px-gutter pb-3 md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0",
  item: "w-[84%] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none",
} as const;
