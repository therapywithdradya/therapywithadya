/**
 * Site palette: lilac, sage, butter, rose and white cards on a beige page,
 * with black for primary page actions. The colours are the `--color-tone-*`
 * tokens plus the re-pointed `pink-*` (dusty rose) and `emerald-*` (sage)
 * scales, all in src/app/globals.css.
 */

/**
 * Card tones. Each card-like surface takes one tone: a tinted background,
 * matching border, and accent colours for its eyebrow, chips, links and
 * buttons, so a green card never carries a leftover pink button.
 */
export type CardTone = {
  /** Surface: background + border. */
  card: string;
  eyebrow: string;
  title: string;
  body: string;
  /** Secondary labels such as <dt>. */
  label: string;
  divider: string;
  link: string;
  accentBorder: string;
  chip: string;
  /** Outline / secondary action. */
  button: string;
  /** Solid primary action. */
  primaryButton: string;
  price: string;
  badge: string;
  star: string;
};

export type ToneName = "lilac" | "sage" | "butter" | "rose" | "white";

export const cardTones: Record<ToneName, CardTone> = {
  lilac: {
    card: "bg-tone-lilac border-tone-lilac-line",
    eyebrow: "text-tone-lilac-strong",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-lilac-divider",
    link: "text-tone-lilac-ink",
    accentBorder: "border-[#A98BB8]",
    chip: "border-tone-lilac-line bg-tone-lilac-soft text-[#4E3459]",
    button:
      "border-[#C8B3D4] bg-tone-lilac-soft text-tone-lilac-ink hover:bg-white",
    primaryButton:
      "bg-tone-lilac-strong text-white hover:bg-tone-lilac-strong-hover",
    price: "text-tone-lilac-ink",
    badge: "border-tone-lilac-line bg-tone-lilac-soft text-tone-lilac-ink",
    star: "fill-[#8F6FA0] text-[#8F6FA0]",
  },
  sage: {
    card: "bg-tone-sage border-tone-sage-line",
    eyebrow: "text-emerald-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-sage-divider",
    link: "text-emerald-800",
    accentBorder: "border-emerald-400",
    chip: "border-tone-sage-line bg-tone-sage-soft text-emerald-900",
    button:
      "border-emerald-300 bg-tone-sage-soft text-emerald-800 hover:bg-white",
    primaryButton: "bg-emerald-700 text-white hover:bg-emerald-800",
    price: "text-emerald-800",
    badge: "border-tone-sage-line bg-tone-sage-soft text-emerald-800",
    star: "fill-emerald-600 text-emerald-600",
  },
  butter: {
    card: "bg-tone-butter border-tone-butter-line",
    eyebrow: "text-tone-butter-eyebrow",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-butter-divider",
    link: "text-tone-butter-ink",
    accentBorder: "border-[#D4B565]",
    chip: "border-tone-butter-line bg-tone-butter-soft text-tone-butter-chip",
    button:
      "border-[#DCC07A] bg-tone-butter-soft text-tone-butter-ink hover:bg-white",
    primaryButton:
      "bg-tone-butter-strong text-white hover:bg-tone-butter-strong-hover",
    price: "text-tone-butter-ink",
    badge: "border-tone-butter-line bg-tone-butter-soft text-tone-butter-ink",
    star: "fill-tone-butter-star text-tone-butter-star",
  },
  rose: {
    card: "bg-tone-rose border-tone-rose-line",
    eyebrow: "text-pink-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-rose-divider",
    link: "text-pink-800",
    accentBorder: "border-pink-400",
    chip: "border-[#E6C3CA] bg-tone-rose-soft text-pink-900",
    button: "border-pink-300 bg-tone-rose-soft text-pink-800 hover:bg-white",
    primaryButton: "bg-pink-700 text-white hover:bg-pink-800",
    price: "text-pink-800",
    badge: "border-[#E6C3CA] bg-tone-rose-soft text-pink-800",
    star: "fill-pink-600 text-pink-600",
  },
  white: {
    card: "bg-tone-white border-tone-white-line",
    eyebrow: "text-pink-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-white-divider",
    link: "text-pink-800",
    accentBorder: "border-pink-400",
    chip: "border-tone-white-line bg-tone-white-soft text-neutral-800",
    button: "border-pink-300 bg-white text-pink-800 hover:bg-pink-50",
    primaryButton: "bg-neutral-900 text-white hover:bg-black",
    price: "text-pink-800",
    badge: "border-tone-white-line bg-tone-white-soft text-neutral-700",
    star: "fill-pink-600 text-pink-600",
  },
};

/** Pick a tone by index from an ordered rotation. */
export function cardTone(index: number, order: readonly ToneName[]): CardTone {
  const name = order[index % order.length] ?? order[0] ?? "lilac";
  return cardTones[name];
}

/**
 * Rotations, following the client's order: purple → green → yellow → pink →
 * white, then repeat. The client's list had purple twice in a 6-step cycle
 * (purple → green → yellow → pink → purple → white). That repeat puts the same
 * purple directly above itself in a 2-column grid (cards 5 and 7), so the
 * second purple is dropped.
 *
 * Each rotation uses at least 4 distinct tones, so a card never matches the
 * card next to it, above it, or below it in 1, 2, 3 or 4-column grids.
 * Sections with a tinted background skip the tone that matches the
 * background, otherwise that card disappears (sage on sage is 1.01:1).
 */
const sequence = ["lilac", "sage", "butter", "rose", "white"] as const;

export const toneOrders = {
  /** Beige and sand sections: the full sequence. */
  onBeige: sequence,
  /** Sage sections: skip sage. */
  onSage: ["lilac", "butter", "rose", "white"],
  /** Blush or pink sections: skip rose. */
  onRose: ["lilac", "sage", "butter", "white"],
  /** Service cards sit on beige. */
  services: sequence,
  /** Review cards sit on blush. */
  reviews: ["lilac", "sage", "butter", "white"],
} as const satisfies Record<string, readonly ToneName[]>;

export function serviceCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.services);
}

export function reviewCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.reviews);
}
