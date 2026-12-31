// Live presence ("focusing now"): the pure half. Spec:
// docs/superpowers/specs/2026-09-18-focus-view-and-live-presence-design.md.
//
// What a client broadcasts on the shared `focus-presence` channel, and what the
// UI derives from what it receives, as plain functions. No runtime imports
// (types only), so `npm test` runs presence.test.ts straight through
// `node --test` with no bundler and no framework. The channel itself lives in
// presence-store.ts; the broadcaster in PresenceProvider.tsx.

export const PRESENCE_TOPIC = "focus-presence";

/**
 * What one client tracks while its timer runs. Deliberately tiny: NEVER a
 * subject, caption, visibility or any other user-entered text.
 */
export interface PresenceMeta {
  phase: "focus" | "break";
  /** Epoch ms the running phase effectively began (start + paused time). */
  since: number;
  /** Focus already done this session: finished pomodoros plus blocks left early. */
  focusMsBefore: number;
  /** Focus block length; caps the in-progress block's contribution. */
  focusMs: number;
}

/** The slice of timer-store state a meta is derived from. */
export interface PresenceTimerInput {
  phase: "idle" | "focus" | "break";
  phaseStartedAt: number | null;
  pausedAt: number | null;
  accumulatedPauseMs: number;
  pomodorosCompleted: number;
  bankedFocusMs: number;
  sessionStartedAt: number | null;
  focusMs: number;
}

/**
 * The meta to broadcast for this timer state; null = don't broadcast: idle,
 * paused, or a break taken before any focus (there's no session to show).
 */
export function deriveMeta(s: PresenceTimerInput): PresenceMeta | null {
  if (
    s.phase === "idle" ||
    s.pausedAt !== null ||
    s.phaseStartedAt === null ||
    s.sessionStartedAt === null
  ) {
    return null;
  }
  return {
    phase: s.phase,
    since: s.phaseStartedAt + s.accumulatedPauseMs,
    focusMsBefore: s.pomodorosCompleted * s.focusMs + s.bankedFocusMs,
    focusMs: s.focusMs,
  };
}

/** A friend's focus time this session, in whole minutes, as of `now`. */
export function sessionFocusMinutes(meta: PresenceMeta, now: number): number {
  const current =
    meta.phase === "focus"
      ? Math.min(meta.focusMs, Math.max(0, now - meta.since))
      : 0;
  return Math.floor((meta.focusMsBefore + current) / 60000);
}

/** Compact badge duration: "12m", "1h", "1h 5m". */
export function shortDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

// Presence payloads come from other clients, so validate the shape before
// trusting it and copy only the known fields (drops `presence_ref` etc.).
function toMeta(v: unknown): PresenceMeta | null {
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const phase = o.phase;
  if (phase !== "focus" && phase !== "break") return null;
  const { since, focusMsBefore, focusMs } = o;
  const ok = [since, focusMsBefore, focusMs].every(
    (n) => typeof n === "number" && Number.isFinite(n) && n >= 0,
  );
  if (!ok) return null;
  return {
    phase,
    since: since as number,
    focusMsBefore: focusMsBefore as number,
    focusMs: focusMs as number,
  };
}

/**
 * Collapse a channel's raw presence state (key → metas, one per open tab) into
 * one meta per user. With several tabs, focus beats break, then the latest
 * `since` wins. Users with no valid meta are left out.
 */
export function readPresenceState(
  state: Record<string, readonly unknown[]>,
): Map<string, PresenceMeta> {
  const byUser = new Map<string, PresenceMeta>();
  for (const [userId, metas] of Object.entries(state)) {
    let best: PresenceMeta | null = null;
    for (const raw of metas) {
      const m = toMeta(raw);
      if (!m) continue;
      if (
        !best ||
        (m.phase === "focus" && best.phase === "break") ||
        (m.phase === best.phase && m.since > best.since)
      ) {
        best = m;
      }
    }
    if (best) byUser.set(userId, best);
  }
  return byUser;
}

/** Sort key for friend rows: focusing (3) → on break (2) → posted today (1) → idle (0). */
export function friendStatusRank(
  meta: PresenceMeta | undefined,
  postedToday: boolean,
): number {
  if (meta?.phase === "focus") return 3;
  if (meta?.phase === "break") return 2;
  return postedToday ? 1 : 0;
}

/**
 * Feed-ribbon copy. `names`: live friends' display names, focusing ones first,
 * never empty. `youInSession` switches from an invitation to "together".
 */
export function ribbonText(
  names: readonly string[],
  youInSession: boolean,
): string {
  const n = names.length;
  if (youInSession) {
    return n === 1
      ? `You and ${names[0]} are in this together`
      : `You and ${n} friends are in this together`;
  }
  if (n === 1) return `${names[0]} is studying right now`;
  if (n === 2) return `${names[0]} and ${names[1]} are studying right now`;
  return `${names[0]} and ${n - 1} others are studying right now`;
}
