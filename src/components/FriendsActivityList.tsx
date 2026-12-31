"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { FriendActivity } from "@/lib/queries";
import { avatarColor, formatFocusTime, initials } from "@/lib/format";
import {
  friendStatusRank,
  sessionFocusMinutes,
  shortDuration,
  type PresenceMeta,
} from "@/lib/presence";
import { usePresenceStore } from "@/lib/presence-store";

const LIVE_TICK_MS = 30_000;

// Rows for the Friends-activity card, with live presence layered over the
// server-fetched activity: a friend whose timer is running shows "Focusing 52m"
// (their focus this session) or "On break" instead of Done / Idle, and live
// friends sort first. Only people the viewer follows ever render; anyone else on
// the channel is ignored. Minutes refresh every 30s, and only while someone is
// live.
export default function FriendsActivityList({
  friends,
}: {
  friends: FriendActivity[];
}) {
  const byUser = usePresenceStore((s) => s.byUser);
  const [now, setNow] = useState(0);
  const anyLive = friends.some((f) => byUser.has(f.profile.id));

  useEffect(() => {
    if (!anyLive) return;
    const first = setTimeout(() => setNow(Date.now()), 0); // `now` may be stale
    const id = setInterval(() => setNow(Date.now()), LIVE_TICK_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [anyLive]);

  const rows = [...friends].sort(
    (a, b) =>
      friendStatusRank(byUser.get(b.profile.id), b.postedToday) -
        friendStatusRank(byUser.get(a.profile.id), a.postedToday) ||
      b.minutesToday - a.minutesToday,
  );

  // `getFriendsActivity` caps this list, but bound the height and scroll so a
  // long follow list stays tidy. `-mr-1 pr-1` keeps the scrollbar off the rows.
  return (
    <div className="scrollbar-slim mt-3 -mr-1 flex max-h-[320px] flex-col gap-1 overflow-y-auto overscroll-contain pr-1">
      {rows.map(({ profile, minutesToday, postedToday }) => {
        const av = avatarColor(profile.id);
        const meta = byUser.get(profile.id);
        return (
          <Link
            key={profile.id}
            href={`/${profile.username}`}
            className="-mx-1 flex items-center gap-2.5 rounded-[10px] px-1 py-1.5 transition-colors hover:bg-well"
          >
            <span
              aria-hidden
              style={{ backgroundColor: av.bg, color: av.text }}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-medium"
            >
              {initials(profile.display_name)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] font-medium text-foreground">
                {profile.display_name}
              </div>
              <div className="truncate text-[12px] text-muted">
                {postedToday
                  ? `${formatFocusTime(minutesToday)} today`
                  : meta
                    ? "Studying now"
                    : "No session yet"}
              </div>
            </div>
            <StatusBadge meta={meta} postedToday={postedToday} now={now} />
          </Link>
        );
      })}
    </div>
  );
}

function StatusBadge({
  meta,
  postedToday,
  now,
}: {
  meta: PresenceMeta | undefined;
  postedToday: boolean;
  now: number;
}) {
  const base =
    "flex flex-shrink-0 items-center gap-1.5 rounded-full border-[0.5px] px-2 py-0.5 text-[11px]";
  const lit = `${base} border-accent-line bg-accent-soft text-accent`;
  const quiet = `${base} border-border bg-well text-muted`;

  if (meta?.phase === "focus") {
    return (
      <span className={lit}>
        <span aria-hidden className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
        </span>
        {/* `now` is 0 until the first tick, a moment after someone goes live. */}
        Focusing{now > 0 && ` ${shortDuration(sessionFocusMinutes(meta, now))}`}
      </span>
    );
  }
  if (meta?.phase === "break") return <span className={quiet}>On break</span>;
  return postedToday ? (
    <span className={lit}>Done</span>
  ) : (
    <span className={quiet}>Idle</span>
  );
}
