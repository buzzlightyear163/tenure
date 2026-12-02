// How this launchpad looks. Change the theme, the fonts, the background and the home page layout here.
// Previews: add ?theme=arctic&fonts=wide&hero=center&visual=curve&decor=none to any URL (scripts/preview_themes.py does this).

import { themes, type Decor, type Theme } from "../lib/themes";
import type { FontSet } from "../lib/fonts";

// TENURE: warm white paper, black text and cobalt. The hero is the holders as rings that close over 24 hours.
// ice (black and blue) · arctic (Leyora) · petrol (Halcyon) · indigo (Shade) · graphite (black and white) · paper (white, black and blue)
export const THEME: Theme = { ...themes.paper, bg: "#f6f5f1", bg2: "#efede7" };

// geist (DEED) · grotesk (Leyora) · wide (Halcyon) · inter (NullSwap) · manrope (Shade) · serif (Corpus) · bricolage (MOAT only)
export const FONTS: FontSet = "manrope";

// The page background pattern: none · grid · dots · rings · contours (MOAT). Keep it faint or none
export const DECOR: Decor = "none";

export const LAYOUT: Layout = {
  // split: text left, visual right · center: big centered headline, visual wide below · board: headline and a live coin board
  hero: "center",
  // curve: the real bonding curve with live coins on it · moat: MOAT's 3D island · custom: src/brand/CustomVisual.tsx
  visual: "custom",
  // Home sections in order: strip · ledger · features · bundle (needs a custom curve) · streaks (needs airdrops) · end
  sections: ["strip", "ledger", "streaks", "end"],
};

export type Layout = {
  hero: "split" | "center" | "board";
  visual: "curve" | "moat" | "custom";
  sections: ("strip" | "ledger" | "features" | "bundle" | "streaks" | "end")[];
};
