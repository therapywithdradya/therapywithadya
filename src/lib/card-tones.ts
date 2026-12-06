import type { CSSProperties } from "react";

/**
 * Card tones: 18 soft colours plus white, spread around the colour wheel so a
 * page of cards reads as a mix rather than a run of pinks.
 *
 * Each tone is plain data (hex values). A card gets its colours through CSS
 * variables set by `tone.style` on its outer element; every class string below
 * reads those variables, so all tones share one set of Tailwind classes.
 *
 * Contrast (WCAG 2.2 AA), checked for every tone in card-tones.test.ts:
 * body text #404040 on bg 7.4:1 or more, ink (eyebrows, links, prices) on bg
 * 5.5:1 or more, white on the solid button 5.2:1 or more, stars 3.4:1 or more.
 */

/** Hue families. Neighbouring cards never share one (see `toneOrder`). */
export type ToneFamily =
  | "pink"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "teal"
  | "blue"
  | "violet"
  | "magenta"
  | "neutral";

export type TonePalette = {
  label: string;
  family: ToneFamily;
  /** Card fill. */
  bg: string;
  /** Border and dividers. */
  line: string;
  /** Chip and secondary-button fill. */
  soft: string;
  /** Eyebrow, link and price text. */
  ink: string;
  /** Solid button fill (white text). */
  strong: string;
  strongHover: string;
  /** Stars and accent borders. */
  star: string;
};

export const tonePalette = {
  blush: { label: "Blush", family: "pink", bg: "#F6D9DE", line: "#E7ABB5", soft: "#FBF0F2", ink: "#883F4B", strong: "#AB4F5F", strongHover: "#934351", star: "#B45B6A" },
  coral: { label: "Coral", family: "pink", bg: "#F8D3CC", line: "#ECA89B", soft: "#FCEDEB", ink: "#843E31", strong: "#AB5140", strongHover: "#914536", star: "#B65644" },
  peach: { label: "Peach", family: "orange", bg: "#FADCC8", line: "#F0B995", soft: "#FDF1E9", ink: "#7C4B29", strong: "#9B5D34", strongHover: "#804D2B", star: "#AA6639" },
  apricot: { label: "Apricot", family: "amber", bg: "#FBE3B6", line: "#F2CB82", soft: "#FDF4E2", ink: "#705522", strong: "#876629", strongHover: "#6C5220", star: "#99742E" },
  sand: { label: "Sand", family: "amber", bg: "#EFE2CF", line: "#DDC6A4", soft: "#F9F3EC", ink: "#685538", strong: "#806845", strongHover: "#695538", star: "#8F744D" },
  butter: { label: "Butter", family: "yellow", bg: "#F6E7A6", line: "#EAD475", soft: "#FBF5DB", ink: "#675A23", strong: "#7B6C2A", strongHover: "#605421", star: "#8B7A2F" },
  pistachio: { label: "Pistachio", family: "lime", bg: "#E3EFC6", line: "#CADE9A", soft: "#F4F9E8", ink: "#536130", strong: "#617239", strongHover: "#4D5A2D", star: "#708341" },
  parrot: { label: "Parrot green", family: "lime", bg: "#DDEDB0", line: "#C5DD83", soft: "#F1F8DF", ink: "#515F2B", strong: "#627234", strongHover: "#4D5A29", star: "#6F823B" },
  sage: { label: "Sage", family: "green", bg: "#DCE6CF", line: "#BECFA9", soft: "#F1F5EC", ink: "#4C5E33", strong: "#5D743E", strongHover: "#4A5C32", star: "#668045" },
  mint: { label: "Mint", family: "green", bg: "#CDEBD3", line: "#A4D7AE", soft: "#EBF7ED", ink: "#35623E", strong: "#40774B", strongHover: "#34603C", star: "#488655" },
  seafoam: { label: "Seafoam", family: "teal", bg: "#C9E9E2", line: "#A0D4C9", soft: "#E9F6F3", ink: "#335E55", strong: "#3F766A", strongHover: "#335E55", star: "#468174" },
  aqua: { label: "Aqua", family: "teal", bg: "#CBE6EE", line: "#A0CEDC", soft: "#EAF5F8", ink: "#375C67", strong: "#447280", strongHover: "#385D69", star: "#4B7E8D" },
  sky: { label: "Sky", family: "blue", bg: "#D3E2F5", line: "#A5C2E6", soft: "#EDF3FB", ink: "#39587E", strong: "#476E9E", strongHover: "#3C5C85", star: "#4F79AE" },
  mist: { label: "Mist", family: "blue", bg: "#DFE3E8", line: "#BCC4CD", soft: "#F2F4F6", ink: "#405977", strong: "#4F6E94", strongHover: "#435C7C", star: "#587AA4" },
  periwinkle: { label: "Periwinkle", family: "violet", bg: "#D7DAF4", line: "#AAB0E4", soft: "#EFF0FB", ink: "#474E90", strong: "#5D65AF", strongHover: "#4D559C", star: "#656DB3" },
  lavender: { label: "Lavender", family: "violet", bg: "#E0D6F2", line: "#BEABE0", soft: "#F3EFFA", ink: "#5E4787", strong: "#785DAA", strongHover: "#684E95", star: "#7F65AE" },
  lilac: { label: "Lilac", family: "magenta", bg: "#EAD5EC", line: "#D3ADD7", soft: "#F7EEF7", ink: "#734077", strong: "#94539A", strongHover: "#7E4683", star: "#9F59A6" },
  orchid: { label: "Orchid", family: "magenta", bg: "#F0D3E6", line: "#DDA8CB", soft: "#F9EDF5", ink: "#774064", strong: "#9C5483", strongHover: "#854870", star: "#A6598B" },
  white: { label: "White", family: "neutral", bg: "#FFFFFF", line: "#EADCC6", soft: "#FAF6EE", ink: "#733949", strong: "#171717", strongHover: "#000000", star: "#A9596B" },
} as const satisfies Record<string, TonePalette>;

export type ToneName = keyof typeof tonePalette;

export const toneNames = Object.keys(tonePalette) as ToneName[];

export function isToneName(value: unknown): value is ToneName {
  return typeof value === "string" && Object.hasOwn(tonePalette, value);
}

/**
 * Rotation order, found by search: side-by-side cards are at least two steps
 * apart on the colour wheel, and cards two or three places apart (the card
 * below in a 2 or 3-column grid) never share a family. Both rules still hold
 * after any section wash drops its own family. card-tones.test.ts checks this.
 */
export const toneOrder: readonly ToneName[] = [
  "blush", "aqua", "white", "sky", "apricot", "parrot", "periwinkle", "coral",
  "mint", "mist", "sand", "lilac", "seafoam", "butter", "lavender", "sage",
  "peach", "orchid", "pistachio",
];

/** Section washes (see section-wash.ts) and the card family each one hides. */
export type WashName = "iris" | "cream" | "peach" | "mint" | "sky" | "lilac" | "blush" | "butter";

export const washFamily: Record<WashName, ToneFamily | null> = {
  iris: "violet",
  cream: null,
  peach: "orange",
  mint: "green",
  sky: "blue",
  lilac: "magenta",
  blush: "pink",
  butter: "yellow",
};

export type CardTone = {
  name: ToneName;
  /** Set on the card's outer element: the colour variables every class reads. */
  style: CSSProperties;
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
   * Companion accents: a green and a warm swatch threaded through a card
   * (services callouts and chips), always from other families than the card.
   */
  companion: {
    callout: string;
    chip: string;
    chipLabel: string;
    chipAlt: string;
    chipAltLabel: string;
  };
};

const shared = {
  card: "border-[color:var(--tone-line)] bg-[color:var(--tone-bg)]",
  eyebrow: "text-[color:var(--tone-ink)]",
  title: "text-neutral-900",
  body: "text-neutral-700",
  label: "text-neutral-800",
  divider: "border-[color:var(--tone-line)]",
  link: "text-[color:var(--tone-ink)]",
  accentBorder: "border-[color:var(--tone-star)]",
  chip: "border-[color:var(--tone-line)] bg-[color:var(--tone-soft)] text-[color:var(--tone-ink)]",
  button:
    "border-[color:var(--tone-line)] bg-[color:var(--tone-soft)] text-[color:var(--tone-ink)] hover:bg-white",
  primaryButton:
    "bg-[color:var(--tone-strong)] text-white hover:bg-[color:var(--tone-strong-hover)]",
  price: "text-[color:var(--tone-ink)]",
  badge: "border-[color:var(--tone-line)] bg-[color:var(--tone-soft)] text-[color:var(--tone-ink)]",
  star: "fill-[var(--tone-star)] text-[color:var(--tone-star)]",
  companion: {
    callout:
      "border-[color:var(--c1-line)] border-l-[color:var(--c1-star)] bg-[color:var(--c1-bg)]",
    chip: "border-[color:var(--c1-line)] bg-[color:var(--c1-bg)] text-[color:var(--c1-ink)]",
    chipLabel: "text-[color:var(--c1-ink)]",
    chipAlt: "border-[color:var(--c2-line)] bg-[color:var(--c2-bg)] text-[color:var(--c2-ink)]",
    chipAltLabel: "text-[color:var(--c2-ink)]",
  },
} as const;

/** The green companion, unless the card is green-ish itself. */
function companionOne(family: ToneFamily): ToneName {
  return family === "lime" || family === "green" || family === "teal" ? "sky" : "parrot";
}

/** The warm companion, unless the card is warm itself. */
function companionTwo(family: ToneFamily): ToneName {
  return family === "yellow" || family === "amber" || family === "orange"
    ? "lavender"
    : "butter";
}

export function companionsFor(name: ToneName): [ToneName, ToneName] {
  const family = tonePalette[name].family;
  return [companionOne(family), companionTwo(family)];
}

function buildTone(name: ToneName): CardTone {
  const p = tonePalette[name];
  const [c1, c2] = companionsFor(name).map((n) => tonePalette[n]);
  const style = {
    "--tone-bg": p.bg,
    "--tone-line": p.line,
    "--tone-soft": p.soft,
    "--tone-ink": p.ink,
    "--tone-strong": p.strong,
    "--tone-strong-hover": p.strongHover,
    "--tone-star": p.star,
    "--c1-bg": c1!.bg,
    "--c1-line": c1!.line,
    "--c1-ink": c1!.ink,
    "--c1-star": c1!.star,
    "--c2-bg": c2!.bg,
    "--c2-line": c2!.line,
    "--c2-ink": c2!.ink,
  } as CSSProperties;
  return { name, style, ...shared };
}

export const cardTones = Object.fromEntries(
  toneNames.map((name) => [name, buildTone(name)]),
) as Record<ToneName, CardTone>;

/** The rotation for a section: the full order minus the wash's own family. */
export function toneSequence(wash: WashName = "cream"): ToneName[] {
  const hidden = washFamily[wash];
  return toneOrder.filter((name) => tonePalette[name].family !== hidden);
}

/**
 * Pick a card's tone.
 * - `override`: a colour chosen in the admin panel; wins when valid.
 * - `wash`: the section's background, so no card matches it.
 * - `offset`: where this section starts in the rotation, so sections on one
 *   page don't all open with the same colour.
 */
export function cardTone(
  index: number,
  options: { wash?: WashName; offset?: number; override?: string | null } = {},
): CardTone {
  if (isToneName(options.override)) return cardTones[options.override];
  const sequence = toneSequence(options.wash);
  const at = (((index + (options.offset ?? 0)) % sequence.length) + sequence.length) % sequence.length;
  return cardTones[sequence[at] ?? "white"];
}
