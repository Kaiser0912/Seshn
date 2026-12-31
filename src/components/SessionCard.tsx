"use client";

import Link from "next/link";
import { Flame, MessageCircle } from "lucide-react";
import type { SessionWithProfile } from "@/lib/database.types";
import type { SessionEdit } from "@/lib/mutations";
import {
  avatarColor,
  formatFocusTime,
  initials,
  pomodoroLabel,
  relativeTime,
  splitSubjects,
} from "@/lib/format";
import SessionCardFooter from "@/components/SessionCardFooter";
import SessionOwnerMenu from "@/components/SessionOwnerMenu";
import VisibilityBadge from "@/components/VisibilityBadge";

// One feed/profile post. Presentational + data-driven (the landing page keeps its
// own `FeedMockup`). A Client Component so `SessionList` can append more cards
// after a "Load more" without a server round-trip per card — it still SSRs to
// HTML on first paint (public profiles stay crawlable). A signed-in viewer gets
// the interactive `SessionCardFooter` (🔥 like + 💬 comments); a signed-out /
// public view keeps a static, read-only footer.
//
// `viewerId` is the signed-in user (null when signed out); `liked` is whether
// that viewer has already liked this session (from a batch lookup by the page).
// `defaultCommentsOpen` lets the session permalink start with the thread expanded
// (a comment notification deep-links straight to its conversation).
export default function SessionCard({
  session,
  viewerId = null,
  liked = false,
  defaultCommentsOpen = false,
  onDeleted,
  onEdited,
}: {
  session: SessionWithProfile;
  viewerId?: string | null;
  liked?: boolean;
  defaultCommentsOpen?: boolean;
  /** Owner-list hooks: let the parent list update its own state on edit/delete
   *  instead of a server round-trip. Omitted on the permalink (server-rendered),
   *  where the owner menu falls back to `router.refresh()`. */
  onDeleted?: (id: string) => void;
  onEdited?: (id: string, fields: SessionEdit) => void;
}) {
  const author = session.profiles;
  const av = avatarColor(author.id);

  // "maths, chem" stored as one string renders as separate pills (Step 19) —
  // display-only, capped at 3 with a "+n" overflow so a tag pile can't take over.
  const subjects = session.subject ? splitSubjects(session.subject) : [];

  const completed = session.pomodoros_completed;
  const planned = session.pomodoros_planned;
  const total = planned ?? completed;
  const filled = Math.min(completed, total);
  const empty = Math.max(0, total - filled);

  return (
    <article className="rounded-[16px] border-[0.5px] border-border bg-card px-4 py-4 sm:px-5">
      {/* Author */}
      <header className="mb-4 flex items-center gap-3">
        <Link
          href={`/${author.username}`}
          tabIndex={-1}
          aria-hidden
          style={{ backgroundColor: av.bg, color: av.text }}
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-[13px] font-medium"
        >
          {initials(author.display_name)}
        </Link>
        <div className="min-w-0">
          <Link
            href={`/${author.username}`}
            className="block truncate text-[14px] font-medium text-foreground hover:underline"
          >
            {author.display_name}
          </Link>
          <Link
            href={`/session/${session.id}`}
            className="block truncate text-[13px] text-muted hover:underline"
          >
            {relativeTime(session.created_at)}
          </Link>
        </div>

        {/* Owner-only edit/delete — shows wherever this card renders (feed,
            profile, permalink) for the author's own posts. */}
        {viewerId === author.id && (
          <SessionOwnerMenu
            session={session}
            onDeleted={onDeleted ? () => onDeleted(session.id) : undefined}
            onEdited={
              onEdited ? (fields) => onEdited(session.id, fields) : undefined
            }
          />
        )}
      </header>

      {/* Focus time */}
      <div className="font-heading text-[36px] font-bold leading-none tracking-[-0.02em] text-foreground tabular-nums">
        {formatFocusTime(session.focus_minutes)}
      </div>

      {/* Pomodoro dots */}
      <div className="mb-3 mt-2.5 flex flex-wrap items-center gap-[5px]">
        {Array.from({ length: filled }).map((_, i) => (
          <span
            key={`f${i}`}
            aria-hidden
            className="h-[9px] w-[9px] rounded-full bg-accent"
          />
        ))}
        {Array.from({ length: empty }).map((_, i) => (
          <span
            key={`e${i}`}
            aria-hidden
            className="h-[9px] w-[9px] rounded-full bg-border"
          />
        ))}
        <span className="ml-1 text-[13px] text-muted">
          {pomodoroLabel(completed, planned)}
        </span>
      </div>

      {/* Subject tags */}
      {subjects.length > 0 && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {subjects.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-[5px] rounded-[20px] border-[0.5px] border-accent-line bg-accent-soft px-2.5 py-1 text-[13px] text-accent"
            >
              <span aria-hidden className="h-[6px] w-[6px] flex-shrink-0 rounded-full bg-accent" />
              {tag}
            </span>
          ))}
          {subjects.length > 3 && (
            <span className="rounded-[20px] border-[0.5px] border-border bg-well px-2 py-1 text-[13px] text-muted">
              +{subjects.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Caption */}
      {session.caption && (
        <p className="mb-2.5 whitespace-pre-wrap text-[14px] leading-[1.5] text-foreground">
          {session.caption}
        </p>
      )}

      {/* Footer — signed-in viewers get the interactive like/comment footer;
          signed-out / public views keep a static, read-only one. */}
      {viewerId ? (
        <SessionCardFooter
          session={session}
          viewerId={viewerId}
          liked={liked}
          defaultCommentsOpen={defaultCommentsOpen}
        />
      ) : (
        <footer className="flex items-center gap-3 border-t-[0.5px] border-border pt-2.5">
          <span className="flex items-center gap-[5px] text-[12px] text-muted">
            <Flame size={14} aria-hidden /> {session.like_count}
            <span className="sr-only">likes</span>
          </span>
          <span className="flex items-center gap-[5px] text-[12px] text-muted">
            <MessageCircle size={14} aria-hidden /> {session.comment_count}
            <span className="sr-only">comments</span>
          </span>
          <VisibilityBadge visibility={session.visibility} />
        </footer>
      )}
    </article>
  );
}
