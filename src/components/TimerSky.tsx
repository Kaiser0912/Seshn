"use client";

import { useEffect, useRef, type ReactNode } from "react";
import SkyScene from "@/components/SkyScene";
import { skyMode } from "@/lib/sky";
import { useTimer, useTimerStore } from "@/lib/timer-store";

// The timer area's sky: a sun crosses it as the block runs, so one glance tells
// how far along you are. `data-mode` picks the colours and `.sky` in globals.css
// also re-points the theme tokens, which is how the cards inside (streak,
// friends) turn into insets without knowing about it.
//
// Vertical layout is fixed, not measured: the horizon sits `--horizon` below the
// top, and TimerCard leaves the same gap before the clock.
export default function TimerSky({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const t = useTimer();
  const mode = skyMode(t.phase, t.isLongBreak);

  // One soft burst of rays where the sun set, when a pomodoro finishes. Compares
  // with the previous count, seeded after hydration, so a refresh never plays it.
  const rays = useRef<SVGGElement>(null);
  const hydrated = useTimerStore((s) => s.hydrated);
  const prevPomos = useRef<number | null>(null);
  useEffect(() => {
    if (!hydrated) return;
    const prev = prevPomos.current;
    prevPomos.current = t.pomodorosCompleted;
    if (prev === null || t.pomodorosCompleted <= prev) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    rays.current?.animate(
      [
        { opacity: 0, transform: "scale(0.4)" },
        { opacity: 0.9, transform: "scale(1)", offset: 0.35 },
        { opacity: 0, transform: "scale(1.5)" },
      ],
      { duration: 1200, easing: "ease-out" },
    );
  }, [hydrated, t.pomodorosCompleted]);

  return (
    <div data-mode={mode} className={`sky relative min-h-full ${className}`}>
      <SkyScene
        mode={mode}
        progress={t.progress}
        still={t.running && t.phase === "focus"}
        raysRef={rays}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
