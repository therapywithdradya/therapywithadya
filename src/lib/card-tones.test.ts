import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  cardTone,
  companionsFor,
  toneNames,
  toneOrder,
  tonePalette,
  toneSequence,
  washFamily,
  type ToneFamily,
  type WashName,
} from "./card-tones";

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const wheel: ToneFamily[] = [
  "pink", "orange", "amber", "yellow", "lime", "green", "teal", "blue", "violet", "magenta",
];

function wheelSteps(a: ToneFamily, b: ToneFamily): number {
  if (a === "neutral" || b === "neutral") return a === b ? 0 : Infinity;
  const d = Math.abs(wheel.indexOf(a) - wheel.indexOf(b));
  return Math.min(d, wheel.length - d);
}

describe("tone palette contrast", () => {
  for (const name of toneNames) {
    const p = tonePalette[name];
    it(`${name} passes WCAG AA`, () => {
      expect(contrast("#404040", p.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.ink, p.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.ink, p.soft)).toBeGreaterThanOrEqual(4.5);
      expect(contrast("#FFFFFF", p.strong)).toBeGreaterThanOrEqual(4.5);
      expect(contrast("#FFFFFF", p.strongHover)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(p.star, p.bg)).toBeGreaterThanOrEqual(3);
      for (const companion of companionsFor(name)) {
        const c = tonePalette[companion];
        // Companion label sits on the card; chip text sits on the companion fill.
        expect(contrast(c.ink, p.bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(c.ink, c.bg)).toBeGreaterThanOrEqual(4.5);
        expect(c.family).not.toBe(p.family);
      }
    });
  }
});

describe("tone rotation", () => {
  it("uses every tone exactly once per cycle", () => {
    expect([...toneOrder].sort()).toEqual([...toneNames].sort());
  });

  for (const wash of Object.keys(washFamily) as WashName[]) {
    it(`keeps neighbours distinct on the ${wash} wash`, () => {
      const seq = toneSequence(wash);
      const hidden = washFamily[wash];
      for (let i = 0; i < seq.length; i++) {
        const here = tonePalette[seq[i]!].family;
        expect(here).not.toBe(hidden);
        // Side by side: at least two steps apart on the colour wheel.
        const next = tonePalette[seq[(i + 1) % seq.length]!].family;
        expect(wheelSteps(here, next)).toBeGreaterThanOrEqual(2);
        // Directly below in a 2 or 3-column grid: a different family.
        for (const d of [2, 3]) {
          expect(tonePalette[seq[(i + d) % seq.length]!].family).not.toBe(here);
        }
      }
    });
  }

  it("lets an admin choice win over the rotation", () => {
    expect(cardTone(0, { override: "sky" }).name).toBe("sky");
    expect(cardTone(0, { override: "not-a-tone" }).name).toBe(toneOrder[0]);
    expect(cardTone(0, { override: null, offset: 2 }).name).toBe(toneOrder[2]);
  });

  it("never hands out a card that matches its wash", () => {
    for (let i = 0; i < 40; i++) {
      expect(tonePalette[cardTone(i, { wash: "blush" }).name].family).not.toBe("pink");
    }
  });
});

describe("database tone list", () => {
  it("matches the palette in 0006_card_tone.sql", () => {
    const sql = readFileSync(join(process.cwd(), "supabase/migrations/0006_card_tone.sql"), "utf8");
    const lists = [...sql.matchAll(/card_tone in \(([^)]*)\)/g)].map((m) =>
      [...m[1]!.matchAll(/'([a-z]+)'/g)].map((n) => n[1]).sort(),
    );
    expect(lists).toHaveLength(2);
    for (const list of lists) expect(list).toEqual([...toneNames].sort());
  });
});
