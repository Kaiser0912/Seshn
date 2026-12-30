"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { skyMode, sunPosition } from "@/lib/sky";
import { useTimer, useTimerStore } from "@/lib/timer-store";

const STARS = [
  [40, 70], [92, 34], [150, 92], [205, 20], [248, 78], [300, 34], [362, 88],
] as const;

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
  const sun = sunPosition(t.progress);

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
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 400 215"
          preserveAspectRatio="xMidYMax meet"
          className="absolute inset-x-0 top-[64px] mx-auto h-[calc(var(--horizon)-56px)] w-full max-w-[520px] overflow-visible"
        >
          {mode === "long" &&
            STARS.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="2.2" fill="#fff" />
            ))}
          <path
            d="M35 205A165 165 0 0 1 365 205"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.4"
            strokeWidth="2.5"
            strokeDasharray="1 10"
            strokeLinecap="round"
          />
          <g transform="translate(365 196)">
            <g ref={rays} opacity="0" className="stroke-[var(--sun)]" strokeWidth="4" strokeLinecap="round">
              {Array.from({ length: 9 }, (_, i) => {
                const a = Math.PI + (Math.PI * i) / 8;
                const [c, s] = [Math.cos(a), Math.sin(a)].map((n) => Number(n.toFixed(3)));
                return <line key={i} x1={c * 36} y1={s * 36} x2={c * 54} y2={s * 54} />;
              })}
            </g>
          </g>
          <circle cx={sun.x} cy={sun.y} r="25" className="fill-[var(--orb)]" />
          {/* The bite that makes the moon a crescent is sky-coloured. */}
          {mode === "long" && (
            <circle cx={sun.x + 10} cy={sun.y - 8} r="20" className="fill-[var(--sky)]" />
          )}
          {mode === "short" && (
            <g fill="#fff" fillOpacity="0.28">
              <path d="M44 112a13 13 0 0 1 4-25 22 22 0 0 1 42-5 16 16 0 0 1 24 14 8 8 0 0 1 0 16Z" />
              <path d="M272 78a11 11 0 0 1 3-21 19 19 0 0 1 36-4 14 14 0 0 1 21 12 7 7 0 0 1 0 13Z" />
            </g>
          )}
        </svg>
        <svg
          viewBox="0 0 400 48"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-[calc(var(--horizon)-24px)] h-12 w-full"
        >
          <path
            d="M0 20C70 4 130 6 200 20S330 36 400 18V48H0Z"
            className="fill-[var(--hill)] transition-[fill] duration-300 motion-reduce:transition-none"
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 top-[calc(var(--horizon)+23px)] bg-[var(--hill)] transition-colors duration-300 motion-reduce:transition-none" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
