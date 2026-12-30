"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Settings,
  SkipForward,
  Square,
} from "lucide-react";
import {
  getPendingSession,
  useTimer,
  useTimerStore,
  type TimerView,
} from "@/lib/timer-store";
import { burstConfetti } from "@/lib/confetti";
import { playAlarm, playTick, unlockAudio } from "@/lib/timer-sounds";
import {
  maybeRequestNotificationPermission,
  useTimerBrowserEffects,
} from "@/lib/timer-browser";
import { useSessionPostStore } from "@/lib/session-post-store";
import { useFocusView } from "@/lib/focus-view-store";
import { skyMode, type SkyMode } from "@/lib/sky";
import ModeTabs from "@/components/ModeTabs";
import TimerSettingsModal from "@/components/TimerSettingsModal";

function phaseLabel(t: TimerView): string {
  if (t.phase === "idle") return "Ready";
  if (t.phase === "focus") return "Focus";
  return t.isLongBreak ? "Long break" : "Break";
}

// Side-effect hook: play the boundary chime when the phase flips (focus↔break,
// including when a break ends) and a soft tick each second while the timer runs
// — focus AND break. Both gated on the user's prefs. The phase ref starts null
// so hydration / first paint never fires a chime. `enabled` keeps a second
// mounted TimerCard (Step 24's /timer page) from double-ringing.
function useTimerSounds(t: TimerView, enabled: boolean): void {
  const prevPhase = useRef<TimerView["phase"] | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const prev = prevPhase.current;
    prevPhase.current = t.phase;
    // Any genuine phase change between two non-idle phases rings (focus→break
    // and break→focus). Not idle→focus (start) and not the hydrate/refresh paint.
    if (prev && prev !== "idle" && prev !== t.phase && t.phase !== "idle") {
      if (t.soundEnabled) playAlarm(t.volume);
    }
  }, [enabled, t.phase, t.soundEnabled, t.volume]);

  useEffect(() => {
    // Tick while the clock is actively running — during focus or break.
    if (!enabled || !(t.tickingEnabled && t.running && t.phase !== "idle")) return;
    const id = setInterval(() => playTick(t.volume), 1000);
    return () => clearInterval(id);
  }, [enabled, t.tickingEnabled, t.running, t.phase, t.volume]);
}

// The Pomodoro timer card. Lives in the app-shell sidebar (desktop) and on the
// /timer tab (mobile, Step 24). All state/persistence is in `@/lib/timer-store`;
// this component is pure presentation + dispatching actions. Visual values track
// the mockup's `.timer-card` (docs/design.md → App design language).
//
// `effects` — since Step 24 two instances can be mounted at once (the sidebar
// one is CSS-hidden on phones, the /timer page adds a second). Global side
// effects (sounds, tab title/favicon, notifications, wake lock, keyboard
// shortcuts, confetti) must run in exactly ONE instance or they double-fire:
// the always-mounted sidebar card keeps them; the /timer page passes false.
export default function TimerCard({
  userId,
  effects = true,
}: {
  userId: string;
  effects?: boolean;
}) {
  const t = useTimer();
  const openModal = useSessionPostStore((s) => s.openModal);
  const postOpen = useSessionPostStore((s) => s.open);
  const [showSettings, setShowSettings] = useState(false);
  // Focus view (expand the timer column). Only the sidebar instance
  // (`effects`) owns it; the /timer page is already full-screen.
  const focusExpanded = useFocusView((s) => s.expanded);
  const toggleFocusView = useFocusView((s) => s.toggle);
  const expanded = effects && focusExpanded;
  useTimerSounds(t, effects);
  useTimerBrowserEffects(t, effects); // tab title, favicon dot, notifications, wake lock

  const onPrimary = () => {
    unlockAudio(); // unlock the AudioContext on this user gesture
    maybeRequestNotificationPermission(); // ditto — needs a user gesture
    if (t.running) t.pause();
    else if (t.phase === "idle") t.start();
    else t.resume();
  };

  // Mode tabs. Leaving a focus block that has run asks first; `block` ties the
  // question to that one block, so it can't reappear over a later one.
  const mode = skyMode(t.phase, t.isLongBreak);
  const [asking, setAsking] = useState<{ mode: SkyMode; block: number } | null>(
    null,
  );
  const askingMode =
    asking && t.phase === "focus" && asking.block === t.pomodorosCompleted
      ? asking.mode
      : null;
  const blockMinutes = Math.floor((t.totalMs - t.remainingMs) / 60000);

  const onSelectMode = (next: SkyMode) => {
    if (next === mode) return setAsking(null);
    if (t.phase === "focus" && t.remainingMs < t.totalMs) {
      return setAsking({ mode: next, block: t.pomodorosCompleted });
    }
    t.selectMode(next);
  };

  // Esc answers "keep focusing" and nothing else (not focus view as well).
  useEffect(() => {
    if (!askingMode) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setAsking(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [askingMode]);

  const onEndSession = () => {
    const pending = getPendingSession();
    if (!pending) return;
    setAsking(null);
    if (t.running) t.pause(); // freeze the clock behind the modal
    openModal(pending);
  };

  // Keyboard shortcuts (Step 16): Space = start/pause/resume, S = skip break,
  // E = end session, F = focus view, Esc = leave it. Off while a modal is open;
  // skipped while typing or when an interactive element has focus (Space would
  // double-fire a focused button).
  // Handlers go through a ref so the listener isn't re-bound every second.
  const keyActions = useRef({ onPrimary, onEndSession, skipBreak: t.skipBreak });
  keyActions.current = { onPrimary, onEndSession, skipBreak: t.skipBreak };
  useEffect(() => {
    if (!effects || showSettings || postOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      // Esc leaves Focus view even while a button (e.g. the expand toggle just
      // clicked) has focus, so it runs before the interactive-element skip.
      if (e.key === "Escape") {
        useFocusView.getState().collapse(); // no-op when not expanded
        return;
      }
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, button, a, [contenteditable=true]"))
        return;
      if (e.key === " ") {
        e.preventDefault(); // keep the page from scrolling
        keyActions.current.onPrimary();
      } else if (e.key === "s" || e.key === "S") {
        keyActions.current.skipBreak(); // no-op unless on a break
      } else if (e.key === "e" || e.key === "E") {
        keyActions.current.onEndSession(); // no-op while idle
      } else if (e.key === "f" || e.key === "F") {
        // md+ only: below that the sidebar is hidden and /timer is full-page.
        if (window.matchMedia("(min-width: 768px)").matches) {
          useFocusView.getState().toggle();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [effects, showSettings, postOpen]);

  // Goal-hit celebration (Step 17): confetti fires the moment the pomodoro
  // count *crosses* the session goal — transition-based (prev ref), so a
  // refresh mid-met-session can't re-fire it. Seeded only after hydration
  // (hydrate jumps the count from 0 in one render). Bursts from the card.
  const cardRef = useRef<HTMLDivElement>(null);
  const hydrated = useTimerStore((s) => s.hydrated);
  const prevPomos = useRef<number | null>(null);
  useEffect(() => {
    if (!effects || !hydrated) return;
    const prev = prevPomos.current;
    prevPomos.current = t.pomodorosCompleted;
    if (prev === null || t.phase === "idle") return;
    if (prev < t.sessionGoal && t.pomodorosCompleted >= t.sessionGoal) {
      // A CSS-hidden card (the sidebar on phones) measures 0×0 — burst from
      // the screen center instead of the top-left corner.
      const rect = cardRef.current?.getBoundingClientRect();
      burstConfetti(
        rect && rect.width > 0
          ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 3 }
          : undefined,
      );
    }
  }, [effects, hydrated, t.pomodorosCompleted, t.sessionGoal, t.phase]);

  // A full clock hasn't been started yet, whatever the mode.
  const primaryLabel = t.running
    ? "Pause"
    : t.remainingMs === t.totalMs
      ? "Start"
      : "Resume";
  const PrimaryIcon = t.running ? Pause : Play;
  // Dots = progress toward the session goal (the long-break cadence is separate).
  const goal = t.sessionGoal;
  const filledDots = Math.min(t.pomodorosCompleted, goal);
  const percent = Math.round(t.progress * 100);
  const idle = t.phase === "idle";
  const onBreak = t.phase === "break";
  const label = phaseLabel(t);
  const ghost =
    "flex cursor-pointer items-center justify-center gap-1.5 rounded-[14px] bg-card font-medium text-foreground transition-colors hover:bg-well-strong disabled:cursor-not-allowed disabled:opacity-50";
  const icon =
    "min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-well";

  // Sits directly on TimerSky: no card of its own. The header is 44px tall and
  // the parent pads 16px, so the clock starts just under the sky's horizon.
  return (
    <div ref={cardRef}>
      <div className="flex h-11 items-center justify-between">
        <ModeTabs mode={mode} onSelect={onSelectMode} />
        <div className="flex items-center">
          {effects && (
            <button
              type="button"
              onClick={toggleFocusView}
              aria-label={expanded ? "Exit focus view" : "Focus view"}
              aria-pressed={expanded}
              aria-keyshortcuts="F"
              title={
                expanded
                  ? "Exit focus view (Esc)"
                  : "Focus view: hide the feed (F)"
              }
              className={`hidden md:flex ${icon}`}
            >
              {expanded ? (
                <Minimize2 size={17} aria-hidden />
              ) : (
                <Maximize2 size={17} aria-hidden />
              )}
            </button>
          )}
          {/* Always available so sound can be tweaked mid-session; the modal
              locks the duration fields while a session is running. */}
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Timer settings"
            aria-haspopup="dialog"
            className={`flex ${icon}`}
          >
            <Settings size={17} aria-hidden />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showSettings && (
          <TimerSettingsModal
            t={t}
            userId={userId}
            onClose={() => setShowSettings(false)}
          />
        )}
      </AnimatePresence>

      {/* The open sky. TimerSky draws the sun; this carries its meaning. */}
      <div className="relative h-[calc(var(--horizon)-30px)]">
        <div
          role="progressbar"
          aria-label={`${label} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="absolute inset-0"
        />
        {/* Removed at once when answered: an exit animation could leave an
            invisible panel over the sky. */}
        {askingMode && (
          <div
            role="alertdialog"
            aria-label="Leave this focus block?"
            aria-describedby="leave-focus-detail"
            className="motion-safe:animate-[focus-view-in_180ms_ease-out] absolute inset-x-0 top-2 mx-auto max-w-[380px] rounded-[18px] bg-[var(--hill)] p-4 text-center"
          >
            <p className="font-heading text-[16px] font-bold text-foreground">
              Leave this focus block?
            </p>
            <p
              id="leave-focus-detail"
              className="mt-1 text-[13px] leading-snug text-foreground"
            >
              {blockMinutes > 0
                ? `Your ${blockMinutes} min still count, but this pomodoro won't.`
                : "This pomodoro won't count."}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => setAsking(null)}
                className="min-h-[44px] flex-1 cursor-pointer rounded-[14px] bg-white text-[14px] font-medium text-[#231F1C] hover:bg-white/90"
              >
                Keep focusing
              </button>
              <button
                type="button"
                onClick={() => {
                  setAsking(null);
                  t.selectMode(askingMode);
                }}
                className={`min-h-[44px] flex-1 text-[14px] ${ghost}`}
              >
                Take a break
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        role="timer"
        aria-live="off"
        aria-label={`${label} — ${t.clock} remaining`}
        className={`text-center font-heading font-bold leading-none tracking-[-0.03em] text-foreground tabular-nums ${
          expanded ? "text-[128px]" : "text-[72px] lg:text-[88px]"
        }`}
      >
        {t.clock}
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onPrimary}
          aria-keyshortcuts="Space"
          className="flex min-h-[56px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[16px] bg-white font-heading text-[19px] font-bold text-[#231F1C] transition-transform hover:bg-white/90 active:scale-[0.985] motion-reduce:transition-none"
        >
          <PrimaryIcon size={18} fill="currentColor" aria-hidden />
          {primaryLabel}
        </button>
        <button
          type="button"
          onClick={t.restart}
          disabled={idle}
          aria-label="Restart current timer"
          title="Restart the current timer (keeps your session)"
          className={`w-[56px] ${ghost}`}
        >
          <RefreshCw size={18} aria-hidden />
        </button>
      </div>

      {/* Break: skip into the next focus block. Any session: end it, which opens
          the wrap-up where you post or discard it. */}
      {t.sessionStarted && (
        <div className="mt-2 flex gap-2 motion-safe:animate-[focus-view-in_180ms_ease-out]">
          {onBreak && (
            <button
              type="button"
              onClick={t.skipBreak}
              aria-keyshortcuts="S"
              className={`min-h-[44px] flex-1 text-[14px] ${ghost}`}
            >
              <SkipForward size={15} aria-hidden />
              Skip break
            </button>
          )}
          <button
            type="button"
            onClick={onEndSession}
            aria-keyshortcuts="E"
            className={`min-h-[44px] flex-1 text-[14px] ${ghost}`}
          >
            <Square size={14} aria-hidden />
            End session
          </button>
        </div>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {Array.from({ length: goal }).map((_, i) => (
          <motion.span
            key={`${i}-${i < filledDots}`}
            aria-hidden
            initial={i < filledDots ? { scale: 0 } : false}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 20 }}
            className={`h-3 w-3 rounded-full border-2 ${
              i < filledDots ? "border-accent bg-accent" : "border-white/60"
            }`}
          />
        ))}
      </div>
      <p className="mb-2 mt-2.5 text-center text-[13px] text-foreground tabular-nums">
        {t.pomodorosCompleted} of {goal} pomodoros · {t.focusMinutes} min focused
      </p>
    </div>
  );
}
