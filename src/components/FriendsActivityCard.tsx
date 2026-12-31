import { getFriendsActivity } from "@/lib/queries";
import FriendsActivityList from "@/components/FriendsActivityList";

// "Friends activity" sidebar card (Step 11): everyone the viewer follows, with how
// much focus they've logged today (each friend's own timezone) and a Done / Idle
// badge — active friends first. An async Server Component, read fresh on every
// navigation so a friend's new session shows up as soon as you move around. Counts
// only sessions RLS lets the viewer see, so private work never leaks in. Mirrors
// the mockup's `.friends-card`. The rows are a client child that layers live
// presence on top.
export default async function FriendsActivityCard({
  userId,
}: {
  userId: string;
}) {
  const friends = await getFriendsActivity(userId);

  return (
    <div className="rounded-[12px] border-[0.5px] border-border bg-card p-4">
      <p className="text-[12px] font-medium uppercase tracking-[0.05em] text-muted">
        Friends activity
      </p>

      {friends.length === 0 ? (
        <p className="mt-2 text-[12px] leading-relaxed text-muted">
          Follow friends to see who&apos;s focusing right now and how long they&apos;ve
          put in today.
        </p>
      ) : (
        <FriendsActivityList friends={friends} />
      )}
    </div>
  );
}
