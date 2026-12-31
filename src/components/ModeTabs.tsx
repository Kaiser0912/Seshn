"use client";

import { useId } from "react";
import { motion, MotionConfig } from "framer-motion";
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
  const pill = useId(); // two timers can be mounted; each slides its own pill

  return (
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label="Timer mode" className="flex">
        {TABS.map((tab) => (
          <button
            key={tab.mode}
            type="button"
            aria-pressed={mode === tab.mode}
            aria-label={tab.short + tab.rest}
            onClick={() => onSelect(tab.mode)}
            className={`relative min-h-9 cursor-pointer whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-foreground transition-colors max-md:min-h-11 ${
              mode === tab.mode ? "" : "hover:bg-well"
            }`}
          >
            {mode === tab.mode && (
              <motion.span
                aria-hidden
                layoutId={pill}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute inset-0 rounded-full bg-card"
              />
            )}
            <span className="relative">
              {tab.short}
              {tab.rest && <span className="md:max-lg:hidden">{tab.rest}</span>}
            </span>
          </button>
        ))}
      </div>
    </MotionConfig>
  );
}
