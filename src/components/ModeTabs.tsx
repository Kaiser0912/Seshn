"use client";

import type { SkyMode } from "@/lib/sky";

const TABS: { mode: SkyMode; short: string; rest: string }[] = [
  { mode: "focus", short: "Focus", rest: "" },
  { mode: "short", short: "Short", rest: " break" },
  { mode: "long", short: "Long", rest: " break" },
];

// Focus / Short break / Long break switch above the clock. The narrow md sidebar
// can't fit the full names beside the icons, so it drops the word "break".
export default function ModeTabs({
  mode,
  onSelect,
}: {
  mode: SkyMode;
  onSelect: (mode: SkyMode) => void;
}) {
  return (
    <div role="group" aria-label="Timer mode" className="flex">
      {TABS.map((tab) => (
        <button
          key={tab.mode}
          type="button"
          aria-pressed={mode === tab.mode}
          aria-label={tab.short + tab.rest}
          onClick={() => onSelect(tab.mode)}
          className={`min-h-9 cursor-pointer whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-foreground transition-colors max-md:min-h-11 ${
            mode === tab.mode ? "bg-card" : "hover:bg-well"
          }`}
        >
          {tab.short}
          {tab.rest && (
            <span className="md:max-lg:hidden">{tab.rest}</span>
          )}
        </button>
      ))}
    </div>
  );
}
