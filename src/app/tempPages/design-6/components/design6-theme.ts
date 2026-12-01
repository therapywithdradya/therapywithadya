import type { CSSProperties } from "react";

/**
 * Demo 6 palette: dusty rose, lilac, cream and mauve cards on a beige page,
 * with black for primary buttons and soft sage section backgrounds.
 *
 * Pink: Tailwind's stock pink is a cool, saturated magenta that fights the
 * warm beige. Demo 6 re-points the whole `pink-*` scale (Tailwind v4 colour
 * variables) to a muted dusty rose, scoped to `#design-6-root`, so every
 * existing `text-pink-700`, `bg-pink-50`, etc. picks it up. The `emerald-*`
 * scale is re-pointed the same way to a soft sage/forest green so both accents
 * share the same low-saturation, warm character.
 */
export const design6ColorScales = {
  "--color-pink-50": "#FCF5F5",
  "--color-pink-100": "#F8E7E9",
  "--color-pink-200": "#F0D0D5",
  "--color-pink-300": "#E4B0B9",
  "--color-pink-400": "#D4909D",
  "--color-pink-500": "#C17282",
  "--color-pink-600": "#A9596B",
  "--color-pink-700": "#8E4658",
  "--color-pink-800": "#733949",
  "--color-pink-900": "#5A2E3A",

  "--color-emerald-50": "#F1F5EF",
  "--color-emerald-100": "#E2EBDE",
  "--color-emerald-200": "#CBDAC4",
  "--color-emerald-300": "#AFC6A6",
  "--color-emerald-400": "#8FAD85",
  "--color-emerald-500": "#71926A",
  "--color-emerald-600": "#5A7A55",
  "--color-emerald-700": "#476345",
  "--color-emerald-800": "#3A5039",
  "--color-emerald-900": "#2F412F",
} as CSSProperties;

/**
 * Card tones. Each card-like surface takes one tone: a tinted background,
 * matching border, and accent colours for its eyebrow, chips, links and
 * buttons. Grids rotate through tones so neighbouring cards differ while the
 * whole set stays one soft family: blush rose, lilac, cream and deeper mauve,
 * repeated as a pattern (light pink → lilac → cream → mauve).
 */
export type CardTone = {
  /** Surface: background + border (+ text colour for dark tones). */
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

export type ToneName = "rose" | "lilac" | "cream" | "mauve";

export const cardTones: Record<ToneName, CardTone> = {
  rose: {
    card: "bg-[#F9ECEE] border-[#EBCFD5]",
    eyebrow: "text-pink-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#ECD3D8]",
    link: "text-pink-800",
    accentBorder: "border-pink-400",
    chip: "border-[#E6C3CA] bg-[#FDF7F8] text-pink-900",
    button: "border-pink-300 bg-[#FDF7F8] text-pink-800 hover:bg-white",
    primaryButton: "bg-pink-700 text-white hover:bg-pink-800",
    price: "text-pink-800",
    badge: "border-[#E6C3CA] bg-[#FDF7F8] text-pink-800",
    star: "fill-pink-500 text-pink-500",
  },
  lilac: {
    card: "bg-[#F2ECF5] border-[#DED1E6]",
    eyebrow: "text-[#6B4A7A]",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#E2D7E9]",
    link: "text-[#5E3F6D]",
    accentBorder: "border-[#A98BB8]",
    chip: "border-[#D9CAE2] bg-[#FAF7FC] text-[#4E3459]",
    button: "border-[#C8B3D4] bg-[#FAF7FC] text-[#5E3F6D] hover:bg-white",
    primaryButton: "bg-[#6B4A7A] text-white hover:bg-[#573B64]",
    price: "text-[#5E3F6D]",
    badge: "border-[#D9CAE2] bg-[#FAF7FC] text-[#5E3F6D]",
    star: "fill-[#A98BB8] text-[#A98BB8]",
  },
  cream: {
    card: "bg-[#FFFDF9] border-[#EADCC6]",
    eyebrow: "text-pink-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#EFE4D0]",
    link: "text-pink-800",
    accentBorder: "border-pink-400",
    chip: "border-[#EADCC6] bg-[#FAF6EE] text-neutral-800",
    button: "border-pink-300 bg-white text-pink-800 hover:bg-pink-50",
    primaryButton: "bg-neutral-900 text-white hover:bg-black",
    price: "text-pink-800",
    badge: "border-[#EADCC6] bg-[#FAF6EE] text-neutral-700",
    star: "fill-pink-500 text-pink-500",
  },
  mauve: {
    card: "bg-[#F2DDE3] border-[#E3C1CB]",
    eyebrow: "text-pink-800",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#E5C6CF]",
    link: "text-pink-800",
    accentBorder: "border-pink-500",
    chip: "border-[#DDB3BF] bg-[#FBF1F4] text-pink-900",
    button: "border-pink-400 bg-[#FBF1F4] text-pink-800 hover:bg-white",
    primaryButton: "bg-pink-800 text-white hover:bg-pink-900",
    price: "text-pink-800",
    badge: "border-[#DDB3BF] bg-[#FBF1F4] text-pink-800",
    star: "fill-pink-600 text-pink-600",
  },
};

/** Pick a tone by index from an ordered rotation. */
export function cardTone(index: number, order: readonly ToneName[]): CardTone {
  const name = order[index % order.length] ?? order[0] ?? "rose";
  return cardTones[name];
}

/**
 * Rotations. Every grid uses a 4-tone cycle, so each card differs from the
 * next three: no two neighbours match side by side or stacked in 1, 2 or
 * 3-column layouts. Grids on pink sections start on lilac/cream so the first
 * cards stand out from the background.
 */
const pattern = ["rose", "lilac", "cream", "mauve"] as const;
const patternOnPink = ["lilac", "cream", "rose", "mauve"] as const;

export const toneOrders = {
  services: pattern,
  reviews: patternOnPink,
  onSage: pattern,
  onBeige: pattern,
  onRose: patternOnPink,
} as const satisfies Record<string, readonly ToneName[]>;

export function serviceCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.services);
}

export function reviewCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.reviews);
}
