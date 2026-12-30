// The app's fonts, served from this folder. They used to come through
// next/font/google, which downloads them during every build; Google sometimes
// answers with a URL shape that Next can't parse, and the build failed at random.
//
// Files are Google Fonts' own variable woff2 subsets (licences: OFL-*.txt here).
// The two latin-ext files cover accented letters in names and captions. They
// load only when such a letter is on the page, so they aren't preloaded, and
// they come first in the font stacks in globals.css: `unicode-range` makes them
// step aside for everything else.
import localFont from "next/font/local";

// next/font needs literal values, hence the repetition below.

export const syne = localFont({
  src: "./syne-latin.woff2",
  weight: "400 800",
  variable: "--font-syne",
});

export const dmSans = localFont({
  src: "./dm-sans-latin.woff2",
  weight: "400 700",
  variable: "--font-dm-sans",
});

export const dmSansExt = localFont({
  src: "./dm-sans-latin-ext.woff2",
  weight: "400 700",
  variable: "--font-dm-sans-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

// App headings, the timer clock and its main button.
export const bricolage = localFont({
  src: "./bricolage-grotesque-latin.woff2",
  weight: "500 700",
  variable: "--font-bricolage",
});

export const bricolageExt = localFont({
  src: "./bricolage-grotesque-latin-ext.woff2",
  weight: "500 700",
  variable: "--font-bricolage-ext",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

export const jetbrainsMono = localFont({
  src: "./jetbrains-mono-latin.woff2",
  weight: "400 500",
  variable: "--font-mono",
  adjustFontFallback: false,
});
