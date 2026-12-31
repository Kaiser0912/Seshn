"use client";

import { useEffect } from "react";
import { useTimerStore } from "@/lib/timer-store";
import { deriveMeta } from "@/lib/presence";
import { retainPresenceChannel, usePresenceStore } from "@/lib/presence-store";

// Live presence, wired into the app shell (mounted once, like PostSessionModal).
// Two jobs:
//  1. keep the shared `focus-presence` channel open while signed in. Receiving
//     is always on; the badges and ribbon read `usePresenceStore`.
//  2. broadcast: mirror THIS user's timer onto the channel. Track while a
//     focus block or break is running; untrack when paused, idle, or when
//     sharing is off (Settings → Privacy). Sends only on real changes (the
//     timer store changes every second, the meta doesn't) and re-sends after
//     every (re)join.
export default function PresenceProvider({
  userId,
  sharePresence,
}: {
  userId: string;
  /** null = the database has no presence support yet: stay off entirely. */
  sharePresence: boolean | null;
}) {
  const available = sharePresence !== null;

  useEffect(() => {
    if (available) return retainPresenceChannel(userId);
  }, [available, userId]);

  useEffect(() => {
    let sentKey: string | undefined; // JSON of what the server holds; undefined = unknown
    let sentJoin = -1;

    function sync() {
      const { channel, joinCount } = usePresenceStore.getState();
      // Pushing before the join completes throws; the next join resends anyway.
      if (!channel || channel.state !== "joined") return;
      const timer = useTimerStore.getState();
      if (!timer.hydrated) return; // the pre-hydration idle default isn't real
      if (joinCount !== sentJoin) {
        sentJoin = joinCount;
        sentKey = undefined; // fresh (re)join: the server holds nothing for us
      }
      const meta = sharePresence ? deriveMeta(timer) : null;
      const key = JSON.stringify(meta);
      if (key === sentKey) return;
      sentKey = key;
      (meta ? channel.track(meta) : channel.untrack()).catch((e: unknown) =>
        console.error("presence track:", e),
      );
    }

    sync();
    const offTimer = useTimerStore.subscribe(sync);
    const offPresence = usePresenceStore.subscribe(sync);
    return () => {
      offTimer();
      offPresence();
    };
  }, [sharePresence]);

  return null;
}
