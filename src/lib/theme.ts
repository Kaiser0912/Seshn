// Light / dark theme. The choice is per device (localStorage); "system" follows
// the OS setting live. `data-theme` on <html> switches the colour variables in
// globals.css. No runtime imports, so `node --test` can run this file directly.

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_KEY = "seshn.theme";

// Browser chrome colour per theme: matches --card, the navbar's surface.
const CHROME = { light: "#FFFFFF", dark: "#201D22" } as const;

const listeners = new Set<() => void>();
let current: ThemeChoice | null = null;

export function parseChoice(raw: string | null): ThemeChoice {
  return raw === "light" || raw === "dark" ? raw : "system";
}

export function resolveTheme(
  choice: ThemeChoice,
  prefersDark: boolean,
): "light" | "dark" {
  if (choice !== "system") return choice;
  return prefersDark ? "dark" : "light";
}

export function getChoice(): ThemeChoice {
  if (current === null) {
    try {
      current = parseChoice(localStorage.getItem(THEME_KEY));
    } catch {
      current = "system"; // storage blocked
    }
  }
  return current;
}

export function subscribeChoice(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function applyChoice(choice: ThemeChoice): void {
  current = choice;
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch {
    // storage blocked: the choice lasts until the page is reloaded
  }
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = resolveTheme(choice, dark);
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", CHROME[theme]));
  listeners.forEach((l) => l());
}

// Runs inline at the top of <body>, before anything paints, so a reload never
// flashes the wrong theme. Also keeps "system" in step with the OS. Must stay
// self-contained: it can't import the functions above.
export const THEME_SCRIPT = `(function(){var q=matchMedia("(prefers-color-scheme: dark)");function a(){var c=null;try{c=localStorage.getItem("${THEME_KEY}")}catch(e){}var d=document.documentElement;if(c!=="light"&&c!=="dark")c=q.matches?"dark":"light";d.dataset.theme=c;var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",c==="dark"?"${CHROME.dark}":"${CHROME.light}")}a();q.addEventListener("change",a)})()`;
