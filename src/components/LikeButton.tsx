"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { likeSession, unlikeSession } from "@/lib/mutations";

// The 🔥 toggle on a SessionCard (Step 8). Optimistic: flip liked + nudge the
// count instantly, fire the write, revert both on a real error. A `23505` on
// like means the row already exists (we're already liked) — treat as success,
// don't revert. Deliberately no `router.refresh()`: the count we show is the
// rendered count ± our own action, which is exactly what the viewer expects;
// other people's concurrent likes reconcile on the next real load. (Refreshing
// would also fight this local state, since useState ignores changed props.)
export default function LikeButton({
  sessionId,
  viewerId,
  initialLiked,
  initialCount,
}: {
  sessionId: string;
  viewerId: string;
  initialLiked: boolean;
  initialCount: number;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [busy, setBusy] = useState(false);
  const [bursts, setBursts] = useState(0); // likes given here; keys the animation

  async function toggle() {
    if (busy) return;
    const next = !liked;
    setBusy(true);
    setLiked(next);
    if (next) setBursts((n) => n + 1);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      const { error } = next
        ? await likeSession(viewerId, sessionId)
        : await unlikeSession(viewerId, sessionId);
      if (error && !(next && error.code === "23505")) {
        // Real failure — undo the optimistic flip.
        setLiked(!next);
        setCount((c) => Math.max(0, c + (next ? -1 : 1)));
        console.error("LikeButton:", error.message);
      }
    } finally {
      setBusy(false);
    }
  }

  // The max-md py/-my pair grows the tap target to ≥44px on phones while the
  // negative margin keeps the footer's visual layout unchanged.
  return (
    <motion.button
      type="button"
      onClick={toggle}
      disabled={busy}
      whileTap={{ scale: 0.85 }}
      transition={{ type: "spring", stiffness: 500, damping: 20 }}
      aria-pressed={liked}
      aria-label={liked ? "Unlike this session" : "Like this session"}
      className={`-m-1 flex cursor-pointer items-center gap-[5px] rounded-md p-1 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-default max-md:-my-[11px] max-md:py-[11px] ${
        liked ? "text-accent" : "text-muted hover:text-foreground"
      }`}
    >
      <span className="relative">
        <Flame
          key={bursts}
          size={17}
          aria-hidden
          className={`${liked ? "fill-accent" : ""} ${
            liked && bursts > 0 ? "motion-safe:animate-[flare_450ms_ease-out]" : ""
          }`}
        />
        {liked && bursts > 0 && (
          <span key={`s${bursts}`} aria-hidden className="motion-reduce:hidden">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <span
                key={deg}
                style={{ rotate: `${deg}deg` }}
                className="absolute left-1/2 top-1/2 h-0 w-0"
              >
                <span className="absolute -left-[1.5px] h-[5px] w-[3px] animate-[spark_500ms_ease-out_both] rounded-full bg-accent" />
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="tabular-nums">{count}</span>
    </motion.button>
  );
}
