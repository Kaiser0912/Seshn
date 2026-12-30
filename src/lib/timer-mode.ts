// Pure timer rules: which break this is, how much focus the session holds, and
// what switching mode does. Type imports only, so `node --test` can run this
// file directly.

import type { SkyMode } from "./sky";
import type { PersistedState } from "./timer-store";

type BreakFields = Pick<
  PersistedState,
  "phase" | "pomodorosCompleted" | "longBreakInterval" | "breakKind"
>;

type FocusFields = Pick<
  PersistedState,
  | "phase"
  | "phaseStartedAt"
  | "pausedAt"
  | "accumulatedPauseMs"
  | "pomodorosCompleted"
  | "focusMs"
  | "bankedFocusMs"
>;

/**
 * A break the user picked is whatever they picked. Otherwise it's the long one
 * when the pomodoro that just finished completed a full interval:
 * `pomodorosCompleted` goes up exactly when we enter the break, so the modulo is
 * correct across refresh / sleep with nothing extra stored.
 */
export function isLongBreak(s: BreakFields): boolean {
  if (s.phase !== "break") return false;
  if (s.breakKind) return s.breakKind === "long";
  return s.pomodorosCompleted > 0 && s.pomodorosCompleted % s.longBreakInterval === 0;
}

/** Focus time inside the current block, capped at the block's length. */
export function blockFocusMs(s: FocusFields, now: number): number {
  if (s.phase !== "focus" || s.phaseStartedAt == null) return 0;
  const elapsed = (s.pausedAt ?? now) - s.phaseStartedAt - s.accumulatedPauseMs;
  return Math.min(s.focusMs, Math.max(0, elapsed));
}

/** All focus this session: finished pomodoros, blocks left early, current block. */
export function totalFocusMs(s: FocusFields, now: number): number {
  return (
    s.pomodorosCompleted * s.focusMs +
    (s.bankedFocusMs ?? 0) + // missing in timers saved before it existed
    blockFocusMs(s, now)
  );
}

/**
 * Jump to another mode at its full length. Running stays running, paused stays
 * paused. Leaving a focus block early banks its minutes but not the pomodoro.
 * A break chosen before any focus starts no session, so it can't be posted.
 * Returns the same reference when `mode` is already the current one.
 */
export function switchMode(
  s: PersistedState,
  mode: SkyMode,
  now: number,
): PersistedState {
  const current: SkyMode =
    s.phase !== "break" ? "focus" : isLongBreak(s) ? "long" : "short";
  if (mode === current) return s;

  const running = s.phase !== "idle" && s.pausedAt === null;
  const fresh = {
    ...s,
    phaseStartedAt: now,
    pausedAt: running ? null : now,
    accumulatedPauseMs: 0,
  };

  if (mode === "focus") {
    if (s.sessionStartedAt == null) {
      return {
        ...fresh,
        phase: "idle",
        phaseStartedAt: null,
        pausedAt: null,
        breakKind: null,
      };
    }
    return { ...fresh, phase: "focus", breakKind: null };
  }
  return {
    ...fresh,
    phase: "break",
    breakKind: mode,
    bankedFocusMs: (s.bankedFocusMs ?? 0) + blockFocusMs(s, now),
  };
}
