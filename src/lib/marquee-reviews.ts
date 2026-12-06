import { cardTone, type WashName } from "@/lib/card-tones";
import type { MarqueeReview } from "@/components/reviews/review-marquee";
import type { TestimonialRow } from "@/types/database";

/** Turn approved reviews into marquee cards, each with its card colour. */
export function toMarqueeReviews(
  items: TestimonialRow[],
  options: { wash?: WashName; offset?: number } = {},
): MarqueeReview[] {
  return items.map((item, idx) => {
    const tone = cardTone(idx, { ...options, override: item.card_tone });
    return {
      id: item.id,
      name: item.display_name.trim() || "Anonymous",
      quote: item.quote,
      rating: item.rating,
      tone: {
        style: tone.style,
        card: tone.card,
        body: tone.body,
        divider: tone.divider,
        link: tone.link,
        star: tone.star,
        button: tone.button,
      },
    };
  });
}
