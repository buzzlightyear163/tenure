// Who this launchpad is, what a launch pays, which curve it uses and what is switched on.
// Shared by the site and the API. Change a value here and every page, the launch, /setup and /api/selftest follow.
// This is the one file that decides the economics. Everything that looks different per project lives in src/brand/.

export const BRAND = {
  name: "TENURE", // wordmark and the platform name written on chain, ideally 3–8 characters
  ticker: "TENURE", // the project's own coin, without $
  tagline: "Your hold time is your share.", // browser title and og card
  description:
    "A launchpad on Raydium LaunchLab where every coin pays its fees to its own holders, weighted by bag × hold time. Weight grows from 1× to 5× over 24 hours, and a sell resets the clock.",
  domain: "tenure.trade", // without https://. SITE_URL in Vercel overrides it
  x: "TenureTrade", // X handle without @. X_URL in Vercel overrides the link
  ca: "F9L831FeAKRkuSnz9KDtzUQR5PSpvwps1MR6YYVEY1jc", // the project's own coin. TOKEN_CA in Vercel overrides it. Shown only once it exists on chain
};

// The first coin launched through this platform, kept on the site as proof the launch flow works.
// Leave it "" until the project's first coin has gone through /launch. It is never the project's own coin.
export const PROOF_LAUNCH = "";

// What every trade on the curve pays, on top of LaunchLab's own 0.25%.
export const ECON = {
  platformFee: 0.01, // to the treasury (the platform wallet). 0 to 0.05
  creatorFee: 0, // to the coin's creator, every trade. 0 to 0.05
  lp: { burn: 1, platform: 0, creator: 0 }, // who gets the LP after graduation. Shares, sum 1. Burned LP is the safest story
};

// The curve every coin launches on.
//   { mode: "standard" }                                      LaunchLab's own curve: opens ≈28 SOL, graduates ≈411 SOL after 85 SOL
//   { mode: "custom", openMcSol: 200, run: 2, enforce: true } opens at openMcSol, graduates at run × the open
// enforce: true writes the curve into LaunchLab as a platform rule, so the program itself rejects any other curve on this platform.
export const CURVE: CurveConfig = { mode: "standard" };

// What is switched on. Each one turns its pages, API checks, launch pills and docs sections on or off.
export const FEATURES = {
  oneTicker: true, // a ticker still trading here can't be launched here again
  scan: true, // the first buyers of every coin are traced to their funders (bundle scan)
  airdrops: true, // the treasury pays holders weighted by hold time, with a board per coin
  creatorBoard: false, // top creators ranked on the rewards page, in line for creator airdrops
  holdLots: true, // tokens bought later start a clock of their own, so a late top-up can't borrow time already held
  tenure: true, // every coin gets a tenure score (average hold time, share held over longHoldHours) and explore sorts by it
  longHoldHours: 24, // what counts as a long hold in the tenure score
  maxDevBuyShare: 0.1, // the dev buy can take at most this share of supply
  devBuyChips: [0, 0.5, 1, 2, 5, 10], // quick picks on /launch, in SOL
};

// Hold-time multipliers (used when FEATURES.airdrops is on). No lock: the chain knows how long a wallet has held.
// With STREAK_SMOOTH the multiplier grows by the minute between these points instead of stepping.
export const STREAK_TIERS = [
  { hours: 0, mult: 1, label: "Just bought" },
  { hours: 1, mult: 2, label: "1 hour" },
  { hours: 4, mult: 3, label: "4 hours" },
  { hours: 12, mult: 4, label: "12 hours" },
  { hours: 24, mult: 5, label: "24 hours" },
];
export const STREAK_SMOOTH = true;

// TENURE: how the platform fee is split, and what counts as a long hold.
export const TENURE = {
  holderShare: 0.7, // of the platform fee, the share paid back to that coin's own holders by tenure. The rest buys back $TENURE
};

// What the payouts and the hold clock are called on the site. MOAT: airdrop / airdrops / hold streak.
export const WORDS = { payout: "payout", payouts: "payouts", Payouts: "Payouts", streak: "hold time" };

export type CurveConfig = { mode: "standard"; enforce?: boolean } | { mode: "custom"; openMcSol: number; run: number; enforce: boolean };
