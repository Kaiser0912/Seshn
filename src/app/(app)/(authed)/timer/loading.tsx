// Shown by the App Router while /timer resolves its per-request data (session
// user + streak + friends activity). The page is `force-dynamic`, so without
// this boundary a tab tap blocks on the server round-trip and the app feels
// hung on mobile — with it, navigation swaps instantly to skeletons like the
// other tabs. Mirrors the page's stack: timer card, streak card, friends card.
import TimerSky from "@/components/TimerSky";

export default function TimerLoading() {
  return (
    <TimerSky>
      <div className="mx-auto flex max-w-2xl flex-col gap-3 p-4">
        {/* TimerCard: the sky itself, with quiet blocks where the clock and button go */}
        <div className="h-11" />
        <div className="h-[calc(var(--horizon)-30px)]" />
        <div className="mx-auto h-[72px] w-52 animate-pulse rounded-[16px] bg-well" />
        <div className="mb-10 mt-2 h-[56px] animate-pulse rounded-[16px] bg-well" />

        {/* StreakCard */}
        <div className="rounded-[12px] border-[0.5px] border-border bg-card p-4">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-12 animate-pulse rounded bg-well" />
            <div className="flex flex-col gap-1.5">
              <div className="h-2.5 w-16 animate-pulse rounded bg-well" />
              <div className="h-2 w-32 animate-pulse rounded bg-well" />
            </div>
          </div>
          <div className="mt-2.5 flex gap-1">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="h-7 flex-1 animate-pulse rounded-[4px] bg-well"
              />
            ))}
          </div>
        </div>

        {/* FriendsActivityCard */}
        <div className="rounded-[12px] border-[0.5px] border-border bg-card p-4">
          <div className="mb-3 h-2.5 w-28 animate-pulse rounded bg-well" />
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="h-7 w-7 flex-shrink-0 animate-pulse rounded-full bg-well" />
                <div className="h-2.5 w-40 animate-pulse rounded bg-well" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </TimerSky>
  );
}
