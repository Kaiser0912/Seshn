"use client";

import { motion } from "framer-motion";

// Labelled on/off switch. Shared by the timer settings and the Settings page.
export default function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex cursor-pointer items-center justify-between gap-2 rounded-[6px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      <span className="text-[13px] text-foreground">{label}</span>
      <span
        aria-hidden
        className={`relative h-[20px] w-[34px] shrink-0 rounded-full transition-colors ${
          checked ? "bg-accent" : "bg-muted"
        }`}
      >
        <motion.span
          aria-hidden
          animate={{ left: checked ? 16 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white"
        />
      </span>
    </button>
  );
}
