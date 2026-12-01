import type { CSSProperties } from "react";

/**
 * Demo 6 palette: dusty rose, ink, sage and warm sand on a beige page.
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
 * whole set stays inside the rose / sage / sand / ink family.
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

export type ToneName = "rose" | "sage" | "sand" | "ink";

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
  sage: {
    card: "bg-[#EDF2EA] border-[#D2DFCC]",
    eyebrow: "text-emerald-700",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#D6E2D0]",
    link: "text-emerald-800",
    accentBorder: "border-emerald-500",
    chip: "border-[#C9D9C2] bg-[#F7FAF6] text-emerald-900",
    button: "border-emerald-300 bg-[#F7FAF6] text-emerald-800 hover:bg-white",
    primaryButton: "bg-emerald-700 text-white hover:bg-emerald-800",
    price: "text-emerald-800",
    badge: "border-[#C9D9C2] bg-[#F7FAF6] text-emerald-800",
    star: "fill-emerald-500 text-emerald-500",
  },
  sand: {
    card: "bg-[#F6ECD8] border-[#E5D3AE]",
    eyebrow: "text-[#86601F]",
    title: "text-neutral-900",
    body: "text-neutral-700",
    label: "text-neutral-800",
    divider: "border-[#E7D7B5]",
    link: "text-[#74521A]",
    accentBorder: "border-[#C49A4E]",
    chip: "border-[#E2CC9F] bg-[#FCF7EC] text-[#5E4416]",
    button: "border-[#D9BD84] bg-[#FCF7EC] text-[#74521A] hover:bg-white",
    primaryButton: "bg-[#86601F] text-white hover:bg-[#6E4E18]",
    price: "text-[#74521A]",
    badge: "border-[#E2CC9F] bg-[#FCF7EC] text-[#74521A]",
    star: "fill-[#C49A4E] text-[#C49A4E]",
  },
  ink: {
    card: "bg-[#211D1B] border-[#211D1B] text-[#F5EEE2]",
    eyebrow: "text-pink-300",
    title: "text-[#FAF6EE]",
    body: "text-[#D9D0C3]",
    label: "text-[#F5EEE2]",
    divider: "border-white/15",
    link: "text-pink-200",
    accentBorder: "border-pink-300",
    chip: "border-white/15 bg-white/5 text-[#F3EADB]",
    button: "border-[#FAF6EE] bg-[#FAF6EE] text-neutral-900 hover:bg-white",
    primaryButton: "bg-[#FAF6EE] text-neutral-900 hover:bg-white",
    price: "text-pink-200",
    badge: "border-white/20 bg-white/10 text-[#F3EADB]",
    star: "fill-pink-300 text-pink-300",
  },
};

/** Pick a tone by index from an ordered rotation. */
export function cardTone(index: number, order: readonly ToneName[]): CardTone {
  const name = order[index % order.length] ?? order[0] ?? "rose";
  return cardTones[name];
}

/** Rotations, chosen so a card never matches the section background behind it. */
export const toneOrders = {
  /** Services (beige sections): all four tones. */
  services: ["rose", "sage", "sand", "ink"],
  /**
   * Reviews (1/2/3-column grid): a 4-tone cycle means any card differs from
   * the next three, so no two neighbours match side by side or stacked.
   */
  reviews: ["sand", "sage", "ink", "rose"],
  /** Sage sections (sessions, research). */
  onSage: ["rose", "sand", "ink"],
  /** Beige sections (events, about work, booking steps). */
  onBeige: ["rose", "sage", "ink", "sand"],
  /** Rose sections (approaches). */
  onRose: ["sage", "sand", "ink"],
} as const satisfies Record<string, readonly ToneName[]>;

export function serviceCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.services);
}

export function reviewCardTheme(index: number): CardTone {
  return cardTone(index, toneOrders.reviews);
}
