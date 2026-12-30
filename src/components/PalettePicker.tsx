"use client";

import { useSyncExternalStore } from "react";
import {
  applyPalette,
  DEFAULT_PALETTE,
  getPalette,
  PALETTE_NAMES,
  PALETTES,
  subscribePalette,
} from "@/lib/palettes";

// Colour theme swatches, used in the avatar menu and on Settings next to
// ThemeToggle. Each swatch shows the theme's three skies: focus, short break,
// long break. Saved per device.
export default function PalettePicker() {
  const selected = useSyncExternalStore(
    subscribePalette,
    getPalette,
    () => DEFAULT_PALETTE,
  );

  return (
    <div role="group" aria-label="Colour theme" className="grid grid-cols-5">
      {PALETTE_NAMES.map((name) => {
        const { label, focus, short, long } = PALETTES[name];
        const active = selected === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={() => applyPalette(name)}
            className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[10px] text-[11px] transition-colors hover:bg-well ${
              active ? "font-medium text-foreground" : "text-muted"
            }`}
          >
            <span
              aria-hidden
              style={{
                background: `linear-gradient(${focus} 0 50%, transparent 0), linear-gradient(90deg, ${short} 0 50%, ${long} 0)`,
              }}
              className={`h-7 w-7 rounded-full ${
                active ? "ring-2 ring-foreground ring-offset-2 ring-offset-card" : ""
              }`}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
