/**
 * Site palette: lilac, sage, butter, rose, lavender and white cards on a beige page,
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
  /**
   * Companion accents: soft sage green and butter beige threaded through a
   * card, so every card carries a little of both whatever its background.
   */
  companion: {
    /** Highlighted quote or hook block. */
    callout: string;
    /** First chip group and its label. */
    chip: string;
    chipLabel: string;
    /** Second chip group and its label. */
    chipAlt: string;
    chipAltLabel: string;
  };
};

/** Companion swatches. Labels pass AA on every card tone (5.62:1 or more). */
const sageAccent = {
  callout: "border-tone-sage-line border-l-emerald-500 bg-tone-sage",
  chip: "border-tone-sage-line bg-tone-sage text-emerald-900",
  label: "text-emerald-700",
};
const butterAccent = {
  callout: "border-tone-butter-line border-l-[#C9A54A] bg-tone-butter",
  chip: "border-tone-butter-line bg-tone-butter text-tone-butter-chip",
  label: "text-tone-butter-eyebrow",
};
const whiteAccent = {
  chip: "border-tone-white-line bg-white text-neutral-800",
};

export type ToneName = "lilac" | "lavender" | "sage" | "butter" | "rose" | "white";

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
    companion: {
      callout: sageAccent.callout,
      chip: sageAccent.chip,
      chipLabel: sageAccent.label,
      chipAlt: butterAccent.chip,
      chipAltLabel: butterAccent.label,
    },
  },
  lavender: {
    card: "bg-tone-lavender border-tone-lavender-line",
    eyebrow: "text-tone-lavender-eyebrow",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-tone-lavender-divider",
    link: "text-tone-lavender-ink",
    accentBorder: "border-[#9C94CC]",
    chip: "border-tone-lavender-line bg-tone-lavender-soft text-tone-lavender-chip",
    button:
      "border-[#B9B3DE] bg-tone-lavender-soft text-tone-lavender-ink hover:bg-white",
    primaryButton:
      "bg-tone-lavender-strong text-white hover:bg-tone-lavender-strong-hover",
    price: "text-tone-lavender-ink",
    badge:
      "border-tone-lavender-line bg-tone-lavender-soft text-tone-lavender-ink",
    star: "fill-tone-lavender-star text-tone-lavender-star",
    companion: {
      callout: butterAccent.callout,
      chip: butterAccent.chip,
      chipLabel: butterAccent.label,
      chipAlt: sageAccent.chip,
      chipAltLabel: sageAccent.label,
    },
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
    companion: {
      callout: butterAccent.callout,
      chip: butterAccent.chip,
      chipLabel: butterAccent.label,
      chipAlt: whiteAccent.chip,
      chipAltLabel: "text-emerald-700",
    },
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
    companion: {
      callout: sageAccent.callout,
      chip: sageAccent.chip,
      chipLabel: sageAccent.label,
      chipAlt: whiteAccent.chip,
      chipAltLabel: "text-tone-butter-eyebrow",
    },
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
    companion: {
      callout: sageAccent.callout,
      chip: sageAccent.chip,
      chipLabel: sageAccent.label,
      chipAlt: butterAccent.chip,
      chipAltLabel: butterAccent.label,
    },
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
    companion: {
      callout: sageAccent.callout,
      chip: sageAccent.chip,
      chipLabel: sageAccent.label,
      chipAlt: butterAccent.chip,
      chipAltLabel: butterAccent.label,
    },
  },
};

/** Pick a tone by index from an ordered rotation. */
export function cardTone(index: number, order: readonly ToneName[]): CardTone {
  const name = order[index % order.length] ?? order[0] ?? "lilac";
  return cardTones[name];
}

/**
 * Rotations, in the client's order: purple → green → yellow → pink → purple →
 * white, then repeat. The two purples are different shades (lilac, then a
 * cooler lavender), so every card in a cycle has its own colour.
 *
 * In 1-column (phone) and 3-column (desktop) grids no two neighbours share a
 * colour family. In a 2-column grid of seven or more cards, card 5 (lavender)
 * sits above card 7 (lilac): same family, different shade. No 2-column grid
 * on the site has that many cards today.
 *
 * Sections with a tinted background drop the tone that matches it (sage on
 * sage is 1.01:1). With one tone gone, a 5-step cycle would put the two
 * purples 2 or 3 apart, so they would stack in 2 or 3-column grids. These
 * rotations run 8 steps instead, with lilac in the first half and lavender in
 * the second, so the purples stay 4 apart.
 */
const sequence = ["lilac", "sage", "butter", "rose", "lavender", "white"] as const;
const onSageSequence = [
  "lilac", "butter", "rose", "white",
  "lavender", "butter", "rose", "white",
] as const;
const onRoseSequence = [
  "lilac", "sage", "butter", "white",
  "lavender", "sage", "butter", "white",
] as const;

export const toneOrders = {
  /** Beige, sand and white sections: the full sequence. */
  onBeige: sequence,
  /** Sage sections: the sequence without sage. */
  onSage: onSageSequence,
  /** Blush or pink sections: the sequence without rose. */
  onRose: onRoseSequence,
  /** Service cards sit on beige. */
  services: sequence,
  /** Review cards sit on blush. */
  reviews: onRoseSequence,
} as const satisfies Record<string, readonly ToneName[]>;

export function serviceCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.services);
}

export function reviewCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.reviews);
}
