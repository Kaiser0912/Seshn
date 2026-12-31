"use client";

// Live presence: the channel half (pure helpers are in presence.ts). One
// private Realtime channel per tab, shared through this zustand store:
// `byUser` feeds the Friends-activity badges and the feed ribbon; `channel` +
// `joinCount` feed the broadcaster in PresenceProvider.
//
// Why a ref-counted module-level manager instead of a plain effect:
// `supabase.channel(topic)` hands back an EXISTING channel with the same
// topic, and `removeChannel` is async. So React StrictMode's dev
// mount → unmount → mount would get the still-leaving channel back and fail
// to subscribe. Releasing schedules the teardown 1s later; a re-retain within
// that window cancels it.

import { create } from "zustand";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import {
  PRESENCE_TOPIC,
  readPresenceState,
  type PresenceMeta,
} from "@/lib/presence";

interface PresenceStore {
  /** Everyone live on the channel (including yourself), by user id. */
  byUser: Map<string, PresenceMeta>;
  /** The joined-or-joining channel; null when closed. */
  channel: RealtimeChannel | null;
  /** Bumps on every SUBSCRIBED (first join + each reconnect), which makes the broadcaster re-track. */
  joinCount: number;
}

export const usePresenceStore = create<PresenceStore>(() => ({
  byUser: new Map(),
  channel: null,
  joinCount: 0,
}));

const TEARDOWN_DELAY_MS = 1000;
let ownerId: string | null = null;
let refs = 0;
let teardownTimer: ReturnType<typeof setTimeout> | null = null;

function open(userId: string): void {
  ownerId = userId;
  const channel = supabase.channel(PRESENCE_TOPIC, {
    config: { private: true, presence: { key: userId } },
  });
  channel.on("presence", { event: "sync" }, () => {
    usePresenceStore.setState({
      byUser: readPresenceState(channel.presenceState()),
    });
  });
  usePresenceStore.setState({ channel });

  // A private channel authorizes on join with the user's JWT. supabase-js only
  // hands realtime the token on SIGNED_IN / TOKEN_REFRESHED, not on a restored
  // session, so set it explicitly before joining.
  void supabase.realtime
    .setAuth()
    .catch((e: unknown) => console.error("presence auth:", e))
    .finally(() => {
      if (usePresenceStore.getState().channel !== channel) return; // closed meanwhile
      channel.subscribe((status, err) => {
        if (status === "SUBSCRIBED") {
          usePresenceStore.setState((s) => ({ joinCount: s.joinCount + 1 }));
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          // Realtime down / policies missing: the UI just shows no live state.
          console.error("presence:", status, err?.message ?? "");
        }
      });
    });
}

function close(): void {
  const { channel } = usePresenceStore.getState();
  ownerId = null;
  usePresenceStore.setState({ channel: null, byUser: new Map() });
  if (channel) void supabase.removeChannel(channel);
}

/**
 * Keep the presence channel open for `userId`. Returns an idempotent release
 * function; the channel closes TEARDOWN_DELAY_MS after the last release.
 */
export function retainPresenceChannel(userId: string): () => void {
  if (teardownTimer !== null) {
    clearTimeout(teardownTimer);
    teardownTimer = null;
  }
  // Account switch without a reload. In practice sign-out → sign-in takes far
  // longer than the teardown delay, so this is a safety net.
  if (ownerId !== null && ownerId !== userId) close();
  if (usePresenceStore.getState().channel === null) open(userId);
  refs += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    refs -= 1;
    if (refs > 0) return;
    teardownTimer = setTimeout(() => {
      teardownTimer = null;
      if (refs === 0) close();
    }, TEARDOWN_DELAY_MS);
  };
}
