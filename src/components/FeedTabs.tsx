import Link from "next/link";

// The Following / Explore tab bar above the feed (Step 12). Each tab is a real
// route, not in-page state, so it's shareable, back-button-friendly, and each
// side gets its own server render: Following = posts from your follow graph;
// Explore = people to follow. `active` paints the current tab green.
export default function FeedTabs({
  active,
}: {
  active: "following" | "explore";
}) {
  const tabs = [
    { key: "following", label: "Following", href: "/feed" },
    { key: "explore", label: "Explore", href: "/explore" },
  ] as const;

  return (
    // Pinned to the top of the scrolling column so the tabs stay reachable as the
    // feed / people list scrolls under them. The negative margins + matching
    // padding bleed the solid background across the page's `p-4` so nothing shows
    // through behind the pills. `pt-4` keeps breathing room below the navbar once
    // stuck; `-mt-4` cancels the page's top padding so the at-rest layout is
    // unchanged.
    <div
      className="sticky top-0 z-10 -mx-4 -mt-4 flex gap-1 bg-background px-4 pt-4 pb-3"
      role="tablist"
      aria-label="Feed"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            role="tab"
            aria-selected={isActive}
            className={
              isActive
                ? "rounded-[20px] border-[0.5px] border-accent bg-accent px-3.5 py-[5px] text-[12px] font-medium text-on-accent"
                : "rounded-[20px] border-[0.5px] border-border px-3.5 py-[5px] text-[12px] text-muted transition-colors hover:border-muted hover:text-foreground"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
