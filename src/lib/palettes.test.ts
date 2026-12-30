import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_PALETTE,
  PALETTES,
  PALETTE_NAMES,
  paletteTokens,
  parsePalette,
} from "./palettes.ts";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The neutral surfaces text sits on, from globals.css.
const SURFACES = {
  light: ["#ffffff", "#f7f5f2", "#f4f0eb"],
  dark: ["#201d22", "#151316", "#2a262d"],
} as const;
const MUTED = { light: "#6b635c", dark: "#aba4ae" } as const;

test("sunrise is the default, and unknown saved values fall back to it", () => {
  assert.equal(DEFAULT_PALETTE, "sunrise");
  assert.equal(parsePalette(null), "sunrise");
  assert.equal(parsePalette("junk"), "sunrise");
  assert.equal(parsePalette("toString"), "sunrise");
  assert.equal(parsePalette("ocean"), "ocean");
});

test("there are five palettes, each with its own name", () => {
  assert.deepEqual(PALETTE_NAMES, ["sunrise", "ocean", "forest", "blossom", "slate"]);
  assert.equal(new Set(PALETTE_NAMES.map((n) => PALETTES[n].label)).size, 5);
});

for (const name of PALETTE_NAMES) {
  for (const theme of ["light", "dark"] as const) {
    test(`${name} ${theme}: all text is at least 4.5:1`, () => {
      const t = paletteTokens(name, theme);
      const pairs: [string, string, string][] = [
        ...SURFACES[theme].map((s): [string, string, string] => ["accent", t.accent, s]),
        ["accent on soft", t.accent, t.accentSoft],
        ["muted on soft", MUTED[theme], t.accentSoft],
        ["button", t.onAccent, t.accent],
        ["button hover", t.onAccent, t.accentStrong],
      ];
      for (const mode of ["focus", "short", "long"] as const) {
        pairs.push([`${mode} sky`, "#ffffff", t.sky[mode]]);
        pairs.push([`${mode} hill`, "#ffffff", t.hill[mode]]);
        pairs.push([`${mode} sun on hill`, t.sun, t.hill[mode]]);
      }
      for (const [what, a, b] of pairs) {
        const c = contrast(a, b);
        assert.ok(c >= 4.5, `${what}: ${a} on ${b} is ${c.toFixed(2)}`);
      }
    });
  }
}
