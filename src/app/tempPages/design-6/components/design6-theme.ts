/**
 * Demo 6 palette: pink, black, green and beige.
 * Service cards rotate through pink, black, blue and green only.
 */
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

export const serviceCardThemes: readonly ServiceCardTheme[] = [
  {
    card: "bg-[#FFF1F5] border-pink-200/80",
    eyebrow: "text-pink-700",
    title: "text-neutral-900",
    body: "text-neutral-600",
    divider: "border-pink-200/70",
    link: "text-pink-700",
    accentBorder: "border-pink-400",
    chip: "border-pink-200/80 bg-white/90 text-neutral-800",
    button: "border-pink-200 bg-white text-pink-700 hover:bg-pink-50",
  },
  {
    card: "bg-neutral-900 border-neutral-800",
    eyebrow: "text-pink-300",
    title: "text-white",
    body: "text-neutral-300",
    divider: "border-white/15",
    link: "text-pink-300",
    accentBorder: "border-pink-300",
    chip: "border-white/20 bg-white/10 text-neutral-100",
    button: "border-pink-300/60 bg-transparent text-pink-200 hover:bg-white/10",
  },
  {
    card: "bg-[#EEF5FF] border-blue-200/80",
    eyebrow: "text-blue-700",
    title: "text-neutral-900",
    body: "text-neutral-600",
    divider: "border-blue-200/70",
    link: "text-blue-700",
    accentBorder: "border-blue-400",
    chip: "border-blue-200/80 bg-white/90 text-neutral-800",
    button: "border-blue-200 bg-white text-blue-700 hover:bg-blue-50",
  },
  {
    card: "bg-[#EEF7F0] border-emerald-200/80",
    eyebrow: "text-emerald-700",
    title: "text-neutral-900",
    body: "text-neutral-600",
    divider: "border-emerald-200/70",
    link: "text-emerald-800",
    accentBorder: "border-emerald-500",
    chip: "border-emerald-200/80 bg-white/90 text-neutral-800",
    button: "border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50",
  },
];

export function serviceCardTheme(index: number): ServiceCardTheme {
  return serviceCardThemes[index % serviceCardThemes.length] ?? serviceCardThemes[0]!;
}
