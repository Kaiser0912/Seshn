// Pure helpers for the timer's sky scene. No runtime imports, so `node --test`
// can run this file directly.

export type SkyMode = "focus" | "short" | "long";

export function skyMode(
  phase: "idle" | "focus" | "break",
  isLongBreak: boolean,
): SkyMode {
  if (phase !== "break") return "focus";
  return isLongBreak ? "long" : "short";
}

// The sun's arc in the scene's viewBox: a half circle standing on the horizon.
const CENTER_X = 200;
const HORIZON_Y = 205;
const RADIUS = 165;

/** Where the sun (or moon) sits for a phase's progress, 0 to 1. */
export function sunPosition(progress: number): { x: number; y: number } {
  const p = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const angle = Math.PI * (1 - p);
  return {
    x: CENTER_X + RADIUS * Math.cos(angle),
    y: HORIZON_Y - RADIUS * Math.sin(angle),
  };
}
