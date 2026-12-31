"use client";

import { useState } from "react";
import ModeTabs from "@/components/ModeTabs";
import SkyScene from "@/components/SkyScene";
import type { SkyMode } from "@/lib/sky";

const MINUTES: Record<SkyMode, number> = { focus: 25, short: 5, long: 15 };
const COPY: Record<SkyMode, string> = {
  focus: "The sun climbs while you work and sets when the block is done.",
  short: "Five minutes off. The sky clears and the clouds come out.",
  long: "After a few rounds you get a longer rest, and a moon.",
};

// The landing page's hands-on timer: the real sky, with a slider standing in for
// time. No timer runs here and nothing is saved.
export default function TimerDemo() {
  const [mode, setMode] = useState<SkyMode>("focus");
  const [progress, setProgress] = useState(0.32);

  const left = Math.round(MINUTES[mode] * 60 * (1 - progress));
  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;

  return (
    <section
      id="try"
      className="mx-auto grid w-full max-w-6xl scroll-mt-16 items-center gap-10 px-6 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_440px] lg:gap-16"
    >
      <div>
        <h2 className="text-balance text-[clamp(32px,5vw,52px)] font-bold leading-[1.05] tracking-[-0.02em]">
          One look tells you how far along you are
        </h2>
        <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-muted">
          Drag the slider to move time, or switch to a break.
        </p>
        <p
          aria-live="polite"
          className="mt-4 min-h-[3.5em] max-w-[46ch] text-[17px] leading-relaxed text-foreground"
        >
          {COPY[mode]}
        </p>
      </div>

      <div
        data-mode={mode}
        className="sky relative overflow-hidden rounded-[24px]"
      >
        <SkyScene mode={mode} progress={progress} />
        <div className="relative p-4">
          <ModeTabs mode={mode} onSelect={setMode} />
          <div className="h-[calc(var(--horizon)-30px)]" />
          <p className="text-center font-heading text-[84px] font-bold leading-none tracking-[-0.03em] tabular-nums">
            {clock}
          </p>
          <label className="mt-6 block px-2 pb-3">
            <span className="mb-3 block text-center text-[14px]">
              Move time
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => setProgress(Number(e.target.value) / 100)}
              aria-valuetext={`${clock} left`}
              className="h-11 w-full cursor-pointer accent-accent"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
