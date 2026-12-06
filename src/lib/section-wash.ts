import type { WashName } from "@/lib/card-tones";

export type { WashName };

/**
 * Section backgrounds: very soft tints that rotate down each page. Every wash
 * fades to the page cream at its top and bottom edges, so neighbouring
 * sections blend instead of meeting in a hard band. Pass the same wash name to
 * `cardTone({ wash })` so no card in the section takes the wash's colour.
 */
export function wash(name: WashName): string {
  return `wash wash-${name}`;
}
