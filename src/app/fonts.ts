import localFont from "next/font/local";

// Self-hosted variable fonts (latin subset, `wght` axis): the build needs no network. Their SIL OFL 1.1 licenses
// live next to the files. To rebrand, swap the files and keep the two `variable` names, which the theme reads.

/** Interface and body copy. */
export const textFont = localFont({
  src: "../styles/fonts/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  style: "normal",
  display: "swap",
  variable: "--font-text",
  adjustFontFallback: "Arial",
});

/** Headings and large figures. Not preloaded: only the text face competes for the first bytes. */
export const headingFont = localFont({
  src: "../styles/fonts/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  preload: false,
  variable: "--font-heading",
  adjustFontFallback: "Arial",
});
