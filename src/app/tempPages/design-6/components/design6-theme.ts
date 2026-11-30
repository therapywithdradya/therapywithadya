/**
 * Demo 6 palette: pink, black, green and beige.
 *
 * Cards are harmonised with one rule: every card shares the same warm-cream
 * surface, beige border and neutral text. Only a single accent colour changes
 * per card. It shows as a top bar plus matching eyebrow, quote rule, chips and
 * button, so the cards read as one family with a clear rhythm.
 *
 * Service cards rotate pink → black → blue → green.
 * Review cards rotate pink → green → black (3 per row, so each column keeps one colour).
 */
const cardBase = "bg-[#FFFDF9] border-[#E8DCC6] border-t-4";

export type ServiceCardTheme = {
  card: string;
  eyebrow: string;
  title: string;
  body: string;
  divider: string;
  link: string;
  accentBorder: string;
  chip: string;
  button: string;
};

const shared = {
  title: "text-neutral-900",
  body: "text-neutral-600",
  divider: "border-[#EFE4D0]",
} as const;

export const serviceCardThemes: readonly ServiceCardTheme[] = [
  {
    ...shared,
    card: `${cardBase} border-t-pink-500`,
    eyebrow: "text-pink-700",
    link: "text-pink-700",
    accentBorder: "border-pink-400",
    chip: "border-pink-200 bg-pink-50 text-neutral-800",
    button: "border-pink-300 bg-white text-pink-700 hover:bg-pink-50",
  },
  {
    ...shared,
    card: `${cardBase} border-t-neutral-900`,
    eyebrow: "text-neutral-900",
    link: "text-neutral-900",
    accentBorder: "border-neutral-900",
    chip: "border-neutral-300 bg-neutral-100 text-neutral-800",
    button: "border-neutral-900 bg-neutral-900 text-white hover:bg-black",
  },
  {
    ...shared,
    card: `${cardBase} border-t-blue-600`,
    eyebrow: "text-blue-700",
    link: "text-blue-700",
    accentBorder: "border-blue-500",
    chip: "border-blue-200 bg-blue-50 text-neutral-800",
    button: "border-blue-300 bg-white text-blue-700 hover:bg-blue-50",
  },
  {
    ...shared,
    card: `${cardBase} border-t-emerald-600`,
    eyebrow: "text-emerald-700",
    link: "text-emerald-800",
    accentBorder: "border-emerald-500",
    chip: "border-emerald-200 bg-emerald-50 text-neutral-800",
    button: "border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-50",
  },
];

export function serviceCardTheme(index: number): ServiceCardTheme {
  return serviceCardThemes[index % serviceCardThemes.length] ?? serviceCardThemes[0]!;
}

const reviewAccents = [
  "border-t-pink-500",
  "border-t-emerald-600",
  "border-t-neutral-900",
] as const;

export function reviewCardClass(index: number): string {
  return `${cardBase} ${reviewAccents[index % reviewAccents.length] ?? reviewAccents[0]}`;
}
