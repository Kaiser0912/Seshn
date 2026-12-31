import type { ReactNode } from "react";
import AppNavbar from "@/components/AppNavbar";
import AppSidebar from "@/components/AppSidebar";
import ShellGrid from "@/components/ShellGrid";
import MiniTimer from "@/components/MiniTimer";
import MobileTabBar from "@/components/MobileTabBar";
import PostSessionModal from "@/components/PostSessionModal";
import PresenceProvider from "@/components/PresenceProvider";

// The signed-in app chrome: navbar + the two-column grid (main + the persistent
// sidebar timer) + the post-session modal. Extracted from the (app) layout so the
// public profile page can reuse the SAME shell when a signed-in user views it —
// keeping the navbar and the running timer on screen across that navigation
// (the timer state is a module-level store, so it survives the remount).
// Signed-out profile visitors get a lighter standalone layout instead.
export default function AppShell({
  userId,
  username,
  displayName,
  dailyGoalMinutes,
  sharePresence,
  children,
}: {
  userId: string;
  username: string;
  displayName: string;
  /** Daily focus goal in minutes; null hides the navbar progress ring. */
  dailyGoalMinutes: number | null;
  /** Broadcast "focusing now" to friends; null = not available yet. */
  sharePresence: boolean | null;
  children: ReactNode;
}) {
  // `fixed inset-0` pins the frame to the viewport so the document itself never
  // scrolls — only the two columns scroll internally. (The shared <body> is
  // `min-h-full flex` for the landing page; an `h-dvh` child inside it lets the
  // window scroll too, which produced a stray third scrollbar.)
  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-background">
      <AppNavbar
        userId={userId}
        username={username}
        displayName={displayName}
        dailyGoalMinutes={dailyGoalMinutes}
      />
      {/* Client grid so Focus view can hide <main> and center the sidebar. */}
      <ShellGrid>
        {/* Hidden (not unmounted) in Focus view: feed keeps its scroll, no refetch. */}
        <main className="md:overflow-y-auto md:border-r-[0.5px] md:border-border md:group-data-[expanded=true]/shell:hidden">
          {children}
        </main>
        {/* Desktop-only — on phones the timer lives on /timer (Step 24). */}
        <AppSidebar userId={userId} />
      </ShellGrid>
      <MiniTimer />
      {/* Phone-only bottom nav (Step 24). A flex sibling below the scroll area,
          so content can never hide underneath it. */}
      <MobileTabBar username={username} />
      {/* Mounted at the shell level so it overlays the whole app; opened from the
          TimerCard's "End session" button via the post-session store. */}
      <PostSessionModal userId={userId} />
      {/* One live channel per tab: broadcasts this user's timer and feeds the
          Friends-activity badges and the feed ribbon. */}
      <PresenceProvider userId={userId} sharePresence={sharePresence} />
    </div>
  );
}
