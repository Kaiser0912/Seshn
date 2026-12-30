"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useFocusView } from "@/lib/focus-view-store";

// The app shell's two-column grid (main + sidebar), made a client component so
// it can apply Focus view. `data-expanded` drives `group-data-[expanded=true]:`
// variants on its server-rendered children: <main> hides and the sidebar
// centers. Children pass straight through, so the feed stays mounted (scroll
// position kept, no refetch on collapse). Any route change collapses the view,
// otherwise a nav click would swap the hidden <main> without the user seeing it.
export default function ShellGrid({ children }: { children: ReactNode }) {
  const expanded = useFocusView((s) => s.expanded);
  const pathname = usePathname();

  useEffect(() => {
    useFocusView.getState().hydrate();
  }, []);

  useEffect(() => {
    useFocusView.getState().syncPath(pathname);
  }, [pathname]);

  // Focus view: a click on the empty canvas around the timer column exits it,
  // like Esc. Clicks inside the column (`data-focus-column`, which also holds
  // the inline timer-settings modal) never do. Two more guards: React-portal
  // clicks bubble here through the React tree without being in this DOM
  // subtree, and a text-selection drag that ends outside the column fires a
  // click on the common ancestor. Neither should exit.
  function onCanvasClick(e: MouseEvent<HTMLDivElement>) {
    if (!expanded) return;
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target)) return;
    if (target.closest("[data-focus-column]")) return;
    if (window.getSelection()?.isCollapsed === false) return;
    useFocusView.getState().collapse();
  }

  return (
    <div
      data-expanded={expanded}
      onClick={onCanvasClick}
      className="group/shell grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[1fr_320px] md:overflow-hidden lg:grid-cols-[1fr_400px] md:data-[expanded=true]:grid-cols-1"
    >
      {children}
    </div>
  );
}
