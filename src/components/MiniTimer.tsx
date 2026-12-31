"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Pause, Play } from "lucide-react";
import { skyMode } from "@/lib/sky";
import { useTimer } from "@/lib/timer-store";
import { unlockAudio } from "@/lib/timer-sounds";

const LABEL = { focus: "Focus", short: "Short break", long: "Long break" };

// Phones only: once a timer is underway it stays in sight above the tab bar on
// every page except the Timer tab itself. Tap it to go to the timer, or pause
// and resume right here. Desktop always has the sidebar timer.
export default function MiniTimer() {
  const t = useTimer();
  const pathname = usePathname();
  if (t.phase === "idle" || pathname === "/timer") return null;

  const mode = skyMode(t.phase, t.isLongBreak);

  function toggle() {
    unlockAudio(); // needs a tap, so the end-of-block chime can play
    if (t.running) t.pause();
    else t.resume();
  }

  return (
    <div
      data-mode={mode}
      className="sky relative flex flex-shrink-0 items-center overflow-hidden motion-safe:animate-[rise_300ms_ease-out_backwards] md:hidden"
    >
      <Link
        href="/timer"
        aria-label={`${LABEL[mode]}, ${t.clock} left. Open timer`}
        className="flex min-h-[52px] min-w-0 flex-1 items-center gap-3 pl-4"
      >
        <span className="font-heading text-[22px] font-bold tabular-nums">
          {t.clock}
        </span>
        <span className="flex min-w-0 items-center gap-0.5 truncate text-[13px]">
          {t.running ? LABEL[mode] : "Paused"}
          <ChevronRight size={15} aria-hidden />
        </span>
      </Link>
      <button
        type="button"
        onClick={toggle}
        aria-label={t.running ? "Pause timer" : "Resume timer"}
        className="mr-2 flex h-11 w-11 flex-shrink-0 cursor-pointer items-center justify-center rounded-full"
      >
        {t.running ? (
          <Pause size={20} fill="currentColor" aria-hidden />
        ) : (
          <Play size={20} fill="currentColor" aria-hidden />
        )}
      </button>
      <span
        aria-hidden
        style={{ transform: `scaleX(${t.progress})` }}
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[var(--sun)] transition-transform duration-1000 ease-linear motion-reduce:transition-none"
      />
    </div>
  );
}
