// Colour themes. A palette is a handful of base colours; everything else (hover,
// soft fills, heatmap steps, hills, dark skies) is derived here and written out
// as CSS variables by `paletteCss()`, which the root layout inlines. Neutral
// surfaces are not part of a palette: they live in globals.css.
//
// To add one: add an entry below. palettes.test.ts checks its contrast.
// No runtime imports, so `node --test` can run this file directly.

import type { SkyMode } from "./sky";

type Theme = "light" | "dark";

interface Palette {
  label: string;
  /** Sky per timer mode, in light. Focus doubles as the app accent in light. */
  focus: string;
  short: string;
  long: string;
  /** App accent on dark surfaces. */
  accentDark: string;
  sun: string;
}

export const PALETTES = {
  sunrise: {
    label: "Sunrise",
    focus: "#c2410c",
    short: "#0f766e",
    long: "#4c3fa3",
    accentDark: "#ff9a5c",
    sun: "#ffd166",
  },
  ocean: {
    label: "Ocean",
    focus: "#0369a1",
    short: "#0f766e",
    long: "#3b3a8f",
    accentDark: "#5cc2f5",
    sun: "#ffe08a",
  },
  forest: {
    label: "Forest",
    focus: "#2f7a3a",
    short: "#8a5a12",
    long: "#2b4c7e",
    accentDark: "#7fd08a",
    sun: "#ffe08a",
  },
  blossom: {
    label: "Blossom",
    focus: "#c2366b",
    short: "#6d5bd0",
    long: "#4a2f7a",
    accentDark: "#ff8fb8",
    sun: "#ffd9a0",
  },
  slate: {
    label: "Slate",
    focus: "#475569",
    short: "#3f6b6b",
    long: "#2e2f55",
    accentDark: "#b4c0d4",
    sun: "#f1e3c0",
  },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;
export const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[];
export const DEFAULT_PALETTE: PaletteName = "sunrise";
const PALETTE_KEY = "seshn.palette";

/** `amount` of `a`, the rest `b`. */
function mix(a: string, b: string, amount: number): string {
  const at = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return (
    "#" +
    [1, 3, 5]
      .map((i) => Math.round(at(a, i) * amount + at(b, i) * (1 - amount)))
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

const WHITE = "#ffffff";
const BLACK = "#000000";
const DARK_CARD = "#201d22";
const DARK_WELL = "#2a262d";

export function paletteTokens(name: PaletteName, theme: Theme) {
  const p = PALETTES[name];
  const dark = theme === "dark";
  const accent = dark ? p.accentDark : p.focus;
  const modes = (keep: number): Record<SkyMode, string> => ({
    focus: mix(p.focus, BLACK, keep),
    short: mix(p.short, BLACK, keep),
    long: mix(p.long, BLACK, keep),
  });
  return {
    accent,
    accentStrong: dark ? mix(accent, WHITE, 0.75) : mix(accent, BLACK, 0.8),
    onAccent: dark ? "#231f1c" : WHITE,
    accentSoft: dark ? mix(accent, DARK_CARD, 0.14) : mix(accent, WHITE, 0.08),
    accentLine: dark ? mix(accent, DARK_CARD, 0.36) : mix(accent, WHITE, 0.3),
    heat: (dark ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5, 0.78, 1]).map((n) =>
      mix(accent, dark ? DARK_WELL : WHITE, n),
    ),
    sun: p.sun,
    sky: modes(dark ? 0.7 : 1),
    hill: modes(dark ? 0.54 : 0.78),
  };
}

function rgb(hex: string): string {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");
}

/** CSS variables for every palette in both themes. */
export function paletteCss(): string {
  return PALETTE_NAMES.flatMap((name) =>
    (["light", "dark"] as const).map((theme) => {
      const t = paletteTokens(name, theme);
      const selector =
        ":root" +
        (name === DEFAULT_PALETTE ? "" : `[data-palette="${name}"]`) +
        (theme === "dark" ? '[data-theme="dark"]' : "");
      const vars: Record<string, string> = {
        accent: t.accent,
        "accent-strong": t.accentStrong,
        "on-accent": t.onAccent,
        "accent-soft": t.accentSoft,
        "accent-line": t.accentLine,
        "accent-25": `rgb(${rgb(t.accent)} / 0.25)`,
        "accent-50": `rgb(${rgb(t.accent)} / 0.5)`,
        "accent-80": `rgb(${rgb(t.accent)} / 0.8)`,
        sun: t.sun,
      };
      t.heat.forEach((c, i) => (vars[`heat-${i + 1}`] = c));
      for (const mode of ["focus", "short", "long"] as const) {
        vars[`sky-${mode}`] = t.sky[mode];
        vars[`hill-${mode}`] = t.hill[mode];
      }
      const body = Object.entries(vars).map(([k, v]) => `--${k}:${v}`);
      return `${selector}{${body.join(";")}}`;
    }),
  ).join("");
}

/** Tab-icon dot per mode: lighter than the sky, so it shows on dark tab strips. */
export function dotColor(name: PaletteName, mode: SkyMode): string {
  return mix(PALETTES[name][mode], WHITE, 0.76);
}

export function confettiColors(name: PaletteName): string[] {
  const p = PALETTES[name];
  return [p.sun, p.accentDark, mix(p.focus, WHITE, 0.8), "#fff3b0", WHITE];
}

// --- the user's choice, saved per device ---

const listeners = new Set<() => void>();
let current: PaletteName | null = null;

export function parsePalette(raw: string | null): PaletteName {
  return PALETTE_NAMES.find((n) => n === raw) ?? DEFAULT_PALETTE;
}

export function getPalette(): PaletteName {
  if (current === null) {
    try {
      current = parsePalette(localStorage.getItem(PALETTE_KEY));
    } catch {
      current = DEFAULT_PALETTE; // storage blocked
    }
  }
  return current;
}

export function subscribePalette(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function applyPalette(name: PaletteName): void {
  current = name;
  try {
    localStorage.setItem(PALETTE_KEY, name);
  } catch {
    // storage blocked: the choice lasts until the page is reloaded
  }
  document.documentElement.dataset.palette = name;
  listeners.forEach((l) => l());
}

// Inlined next to THEME_SCRIPT so the first paint already has the right colours.
// An unknown value matches no selector, which leaves the default palette.
export const PALETTE_SCRIPT = `(function(){try{var p=localStorage.getItem("${PALETTE_KEY}");if(p)document.documentElement.dataset.palette=p}catch(e){}})()`;
