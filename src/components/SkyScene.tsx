import type { Ref } from "react";
import { sunPosition, type SkyMode } from "@/lib/sky";

const STARS = [
  [40, 70], [92, 34], [150, 92], [205, 20], [248, 78], [300, 34], [362, 88],
] as const;

// The drawing behind a `.sky` element: sun or moon, clouds or stars, and hills.
// Purely decorative. Colours come from `data-mode` on the parent, the horizon
// from its `--horizon`. Used by the real timer and by the landing page's demo.
export default function SkyScene({
  mode,
  progress,
  still = false,
  raysRef,
}: {
  mode: SkyMode;
  progress: number;
  /** No idle motion: set while a focus block is counting down. */
  still?: boolean;
  /** The burst shown when a pomodoro finishes; the timer animates it. */
  raysRef?: Ref<SVGGElement>;
}) {
  const sun = sunPosition(progress);

  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <svg
        viewBox="0 0 400 215"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-x-0 top-[64px] mx-auto h-[calc(var(--horizon)-56px)] w-full max-w-[520px] overflow-visible"
      >
        {mode === "long" &&
          STARS.map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="2.2"
              fill="#fff"
              style={{ animationDelay: `${(x % 7) * -600}ms` }}
              className="motion-safe:animate-[twinkle_4s_ease-in-out_infinite]"
            />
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
          <g ref={raysRef} opacity="0" className="stroke-[var(--sun)]" strokeWidth="4" strokeLinecap="round">
            {Array.from({ length: 9 }, (_, i) => {
              const a = Math.PI + (Math.PI * i) / 8;
              const [c, s] = [Math.cos(a), Math.sin(a)].map((n) => Number(n.toFixed(3)));
              return <line key={i} x1={c * 36} y1={s * 36} x2={c * 54} y2={s * 54} />;
            })}
          </g>
        </g>
        {/* Glides between ticks, and swings back across on a mode change. Its
            halo breathes only while nothing is counting down on a focus block:
            the scene stays still when you're meant to be working. */}
        <g
          style={{ transform: `translate(${sun.x}px, ${sun.y}px)` }}
          className="transition-transform duration-1000 ease-linear motion-reduce:transition-none"
        >
          <circle
            r="36"
            opacity="0.22"
            className={`fill-[var(--orb)] ${
              still
                ? ""
                : "motion-safe:animate-[breathe_5s_ease-in-out_infinite]"
            }`}
          />
          <circle r="25" className="fill-[var(--orb)]" />
          {/* The bite that makes the moon a crescent is sky-coloured. */}
          {mode === "long" && (
            <circle
              cx="10"
              cy="-8"
              r="20"
              className="fill-[var(--sky)] transition-[fill] duration-300 motion-reduce:transition-none"
            />
          )}
        </g>
        {mode === "short" && (
          <g fill="#fff" fillOpacity="0.28">
            <path className="motion-safe:animate-[drift_14s_ease-in-out_infinite_alternate]" d="M44 112a13 13 0 0 1 4-25 22 22 0 0 1 42-5 16 16 0 0 1 24 14 8 8 0 0 1 0 16Z" />
            <path className="motion-safe:animate-[drift_19s_ease-in-out_infinite_alternate-reverse]" d="M272 78a11 11 0 0 1 3-21 19 19 0 0 1 36-4 14 14 0 0 1 21 12 7 7 0 0 1 0 13Z" />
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
  );
}
