import { Suspense } from "react";
import TimerCard from "@/components/TimerCard";
import TimerSky from "@/components/TimerSky";
import StreakCard from "@/components/StreakCard";
import FriendsActivityCard from "@/components/FriendsActivityCard";

function StreakSkeleton() {
  return (
    <div className="animate-pulse rounded-[12px] border-[0.5px] border-border bg-card p-4">
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-16 rounded-[6px] bg-well" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-20 rounded bg-well" />
          <div className="h-2.5 w-32 rounded bg-well" />
        </div>
      </div>
      <div className="mt-2.5 flex gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-7 flex-1 rounded-[4px] bg-well" />
        ))}
      </div>
    </div>
  );
}

function FriendsSkeleton() {
  return (
    <div className="animate-pulse rounded-[12px] border-[0.5px] border-border bg-card p-4">
      <div className="mb-3 h-2.5 w-28 rounded bg-well" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="mb-2 flex items-center gap-2 py-1">
          <div className="h-7 w-7 flex-shrink-0 rounded-full bg-well" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-24 rounded bg-well" />
            <div className="h-2.5 w-16 rounded bg-well" />
          </div>
          <div className="h-5 w-10 rounded-full bg-well" />
        </div>
      ))}
    </div>
  );
}

// Desktop-only since Step 24: phones get the timer on the /timer tab instead of
// the old stacked-above-the-feed layout, so the whole aside hides below md (the
// old `order` reflow + the md-gated inner wrapper are gone with it).
export default function AppSidebar({ userId }: { userId: string }) {
  return (
    <aside className="hidden [scrollbar-width:none] md:block md:overflow-y-auto [&::-webkit-scrollbar]:hidden">
      <TimerSky>
        {/* Focus view (data-expanded on ShellGrid): one centered column, timer
            first, then Streak and Friends. Top-aligned, because the sky's horizon
            is a fixed distance from the top. `data-focus-column` marks the area
            where clicks do NOT exit focus view (ShellGrid's click-outside check). */}
        <div
          data-focus-column
          className="flex flex-col gap-3 p-4 group-data-[expanded=true]/shell:mx-auto group-data-[expanded=true]/shell:w-full group-data-[expanded=true]/shell:max-w-[520px] group-data-[expanded=true]/shell:gap-5 group-data-[expanded=true]/shell:motion-safe:animate-[focus-view-in_200ms_ease-out]"
        >
          <TimerCard userId={userId} />
          <div className="flex flex-col gap-3">
            <Suspense fallback={<StreakSkeleton />}>
              <StreakCard userId={userId} />
            </Suspense>
            <Suspense fallback={<FriendsSkeleton />}>
              <FriendsActivityCard userId={userId} />
            </Suspense>
          </div>
          <p className="hidden text-center text-[11px] text-muted group-data-[expanded=true]/shell:block">
            Press <kbd className="text-muted">Esc</kbd> or click outside to exit
            focus view
          </p>
        </div>
      </TimerSky>
    </aside>
  );
}
