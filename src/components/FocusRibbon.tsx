"use client";

import { useRouter } from "next/navigation";
import { avatarColor, initials } from "@/lib/format";
import { friendStatusRank, ribbonText } from "@/lib/presence";
import { usePresenceStore } from "@/lib/presence-store";
import { useTimerStore } from "@/lib/timer-store";
import { unlockAudio } from "@/lib/timer-sounds";
import { maybeRequestNotificationPermission } from "@/lib/timer-browser";

export interface RibbonFriend {
  id: string;
  display_name: string;
}

// Strip above the feed while someone you follow is in a session: "Ayush is
// focusing right now", with a button that starts your own timer. Placed where
// people decide whether to study. Once you're in a session too it becomes "You
// and 2 friends". Renders nothing when nobody is live.
export default function FocusRibbon({ following }: { following: RibbonFriend[] }) {
  const byUser = usePresenceStore((s) => s.byUser);
  const phase = useTimerStore((s) => s.phase);
  const hydrated = useTimerStore((s) => s.hydrated);
  const router = useRouter();

  const live = following
    .filter((f) => byUser.has(f.id))
    .sort(
      (a, b) =>
        friendStatusRank(byUser.get(b.id), false) -
        friendStatusRank(byUser.get(a.id), false),
    );

  const youInSession = hydrated && phase !== "idle";

  function focusWithThem() {
    unlockAudio(); // needs a tap, so the end-of-block chime can play
    maybeRequestNotificationPermission(); // ditto
    useTimerStore.getState().start();
    // Phones keep the timer on its own tab.
    if (!window.matchMedia("(min-width: 768px)").matches) router.push("/timer");
  }

  // The live region stays mounted so screen readers hear someone arrive.
  return (
    <div role="status" className={live.length === 0 ? "hidden" : undefined}>
      {live.length > 0 && (
        <div className="rise flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[16px] border-[0.5px] border-accent-line bg-accent-soft px-4 py-3">
          <div aria-hidden className="flex flex-shrink-0 -space-x-2">
            {live.slice(0, 3).map((f) => {
              const av = avatarColor(f.id);
              return (
                <span
                  key={f.id}
                  style={{ backgroundColor: av.bg, color: av.text }}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-medium ring-2 ring-accent-soft"
                >
                  {initials(f.display_name)}
                </span>
              );
            })}
          </div>
          <p className="min-w-[10ch] flex-1 text-[14px] font-medium text-foreground">
            {ribbonText(
              live.map((f) => f.display_name),
              youInSession,
            )}
          </p>
          {hydrated && !youInSession && (
            <button
              type="button"
              onClick={focusWithThem}
              className="min-h-[40px] flex-shrink-0 cursor-pointer rounded-[12px] bg-accent px-4 text-[14px] font-medium text-on-accent transition-colors hover:bg-accent-strong max-md:min-h-[44px]"
            >
              Focus with them
            </button>
          )}
        </div>
      )}
    </div>
  );
}
