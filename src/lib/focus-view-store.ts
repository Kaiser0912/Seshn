"use client";

// Focus view: expand the timer column and hide the feed (spec:
// docs/superpowers/specs/2026-09-18-focus-view-and-live-presence-design.md).
// A shell-level UI flag, so it's a tiny zustand store: ShellGrid applies it,
// TimerCard toggles it. Persisted per device in localStorage so a refresh while
// studying keeps the view. Hydrated in an effect (not at store creation) so SSR
// and the first client paint both render collapsed, the same pattern as
// timer-store.

import { create } from "zustand";

const STORAGE_KEY = "seshn.focusView";

interface FocusViewState {
  expanded: boolean;
  hydrated: boolean;
  enteredPath: string | null;
  hydrate: () => void;
  toggle: () => void;
  collapse: () => void;
  syncPath: (pathname: string) => void;
}

function save(expanded: boolean): void {
  try {
    if (expanded) localStorage.setItem(STORAGE_KEY, "1");
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode / blocked storage: the view just won't survive a refresh.
  }
}

export const useFocusView = create<FocusViewState>((set, get) => ({
  expanded: false,
  hydrated: false,
  enteredPath: null,

  hydrate() {
    if (get().hydrated) return;
    let expanded = false;
    try {
      expanded = localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      expanded = false;
    }
    set({ expanded, hydrated: true });
  },

  toggle() {
    const expanded = !get().expanded;
    save(expanded);
    set({ expanded });
  },

  collapse() {
    if (!get().expanded) return;
    save(false);
    set({ expanded: false });
  },

  syncPath(pathname) {
    const { enteredPath } = get();
    if (enteredPath !== null && enteredPath !== pathname) {
      get().collapse();
    }
    set({ enteredPath: pathname });
  },
}));
