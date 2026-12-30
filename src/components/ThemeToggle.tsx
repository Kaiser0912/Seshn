"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  applyChoice,
  getChoice,
  subscribeChoice,
  type ThemeChoice,
} from "@/lib/theme";

const OPTIONS: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

// System / Light / Dark switch, used in the avatar menu and on Settings. Saved
// per device. Both copies read the same store, so they never disagree.
export default function ThemeToggle() {
  const choice = useSyncExternalStore(
    subscribeChoice,
    getChoice,
    () => "system" as const,
  );

  return (
    <div
      role="group"
      aria-label="Theme"
      className="flex gap-1 rounded-[10px] bg-well p-1"
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={choice === value}
          onClick={() => applyChoice(value)}
          className={`flex min-h-[32px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-2 text-[12px] font-medium transition-colors max-md:min-h-[44px] ${
            choice === value
              ? "bg-card text-foreground shadow-sm"
              : "text-muted hover:text-foreground"
          }`}
        >
          <Icon size={13} aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
