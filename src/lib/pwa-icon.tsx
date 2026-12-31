import { ImageResponse } from "next/og";

// Renders the PWA launcher icon: the same sunrise as app/icon.svg, filling the
// whole square. The sun stays inside the maskable safe zone (a masked circle
// keeps the center 40%) and the sky and hill can be cropped freely, so one PNG
// serves `purpose: "any"` and `purpose: "maskable"`. Shared by the /icon-192.png
// and /icon-512.png routes.
export function renderAppIcon(size: number): ImageResponse {
  return new ImageResponse(
    (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <rect width="64" height="64" fill="#C2410C" />
        <circle cx="32" cy="33" r="16" fill="#FFD166" />
        <path d="M0 42C12 34 24 36 34 42S54 47 64 39V64H0Z" fill="#8A2F0B" />
      </svg>
    ),
    { width: size, height: size },
  );
}
