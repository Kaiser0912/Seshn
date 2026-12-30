// Timer favicon dot (Step 15). While a session runs the tab icon becomes a
// solid status dot (mode colour = running, gray = paused) so the timer stays
// glanceable from another tab. Next.js emits the real icon links
// from src/app/favicon.ico + icon.svg. React owns those elements and removes
// them itself on navigation, so they must stay in <head>: detaching them made
// React crash (removeChild of null) and hard-reload the page mid-session. We
// switch them off by changing `rel`, and put it back on reset.

const LINK_ID = "seshn-timer-favicon";

const OFF_REL = "seshn-icon-off";

let currentColor: string | null = null;

function drawDot(color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.beginPath();
  ctx.arc(16, 16, 12, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  return canvas.toDataURL("image/png");
}

// Runs on every call, not just the first: navigation can add fresh icon links.
function muteOriginalIcons(): void {
  // "rel~=" also catches "shortcut icon"
  document
    .querySelectorAll<HTMLLinkElement>(`link[rel~='icon']:not(#${LINK_ID})`)
    .forEach((link) => {
      link.dataset.seshnRel = link.rel;
      link.rel = OFF_REL;
    });
}

export function setFaviconDot(color: string): void {
  if (typeof document === "undefined") return;
  if (color === currentColor) {
    muteOriginalIcons();
    return;
  }
  const href = drawDot(color);
  if (!href) return; // canvas unavailable — keep the real favicon

  muteOriginalIcons();

  let link = document.getElementById(LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = LINK_ID;
    link.rel = "icon";
    link.type = "image/png";
    document.head.appendChild(link);
  }
  link.href = href;
  currentColor = color;
}

export function resetFavicon(): void {
  if (typeof document === "undefined" || currentColor === null) return;
  document.getElementById(LINK_ID)?.remove();
  document
    .querySelectorAll<HTMLLinkElement>(`link[rel='${OFF_REL}']`)
    .forEach((link) => {
      link.rel = link.dataset.seshnRel ?? "icon";
      delete link.dataset.seshnRel;
    });
  currentColor = null;
}
