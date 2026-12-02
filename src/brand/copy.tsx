// Every text on the site. The shape and the limits are in src/lib/copy-types.ts.
// No number by hand: the Live components keep the text true when the curve, the fees or the SOL price change.

import type { Copy } from "../lib/copy-types";
import SampleRound from "./SampleRound";
import { Fee, GradSol, MaxMult, OpenSol, ProtocolFee, Raise, TotalFee, pctText } from "../components/Live";
import { ECON, FEATURES, STREAK_TIERS, TENURE } from "../../shared/brand";

// TENURE's own numbers, from shared/brand.ts.
const HolderShare = () => <>{pctText(TENURE.holderShare)}</>; // share of the platform fee that goes back to holders
const HolderFee = () => <>{pctText(ECON.platformFee * TENURE.holderShare)}</>; // the same, per trade
const BuybackFee = () => <>{pctText(ECON.platformFee * (1 - TENURE.holderShare))}</>;
const LongH = () => <>{FEATURES.longHoldHours} hours</>;
const FullH = () => <>{STREAK_TIERS[STREAK_TIERS.length - 1].hours} hours</>;

export const COPY: Copy = {
  hero: {
    eyebrow: "A launchpad on Raydium LaunchLab",
    title: [
      "Time is",
      <>
        your <em>share</em>.
      </>,
    ],
    lead: (
      <>
        Every coin here pays its fees to its own holders, weighted by <b>bag × hold time</b>. Your weight climbs from 1× to <MaxMult /> in <FullH />. Sell, and your clock
        starts over.
      </>
    ),
    primary: "Launch a coin",
    secondary: "How it pays",
    curveStrip: false,
  },
  token: { label: "Our own coin · paid by tenure" },
  strip: { label: "On the clock", empty: "No coins yet. Start the first clock." },
  ledger: {
    title: (
      <>
        Launchpads pay the fastest hands. <em>TENURE pays the ones who stay.</em>
      </>
    ),
    left: "Everywhere else",
    right: "On TENURE",
    rows: [
      {
        bad: "Fees go to the dev and the bots.",
        good: (
          <>
            <HolderShare /> of the platform fee goes back to the coin's own holders, weighted by bag × hold time.
          </>
        ),
        tag: "Paid to hold",
      },
      {
        bad: "A flipper and a holder earn the same.",
        good: (
          <>
            Weight grows by the minute, from 1× to <MaxMult /> over <FullH />. A day-old bag outweighs a fresh one of the same size.
          </>
        ),
        tag: "Time counts",
      },
      { bad: "Sell, re-buy, farm the rewards.", good: "Any sell resets your clock to zero. New tokens start a clock of their own.", tag: "No farming" },
      { bad: "Bundles collect from block one.", good: "Wallets the scan ties to a bundle, and fresh first-block wallets, get no share.", tag: "Bundles left out" },
      {
        bad: "No way to tell holders from flippers.",
        good: (
          <>
            Every coin shows its tenure: average hold time and the share of supply held over <LongH />.
          </>
        ),
        tag: "Tenure score",
      },
      {
        bad: "Rewards you have to trust.",
        good: "No lock, no staking. Hold time is read from the chain, and every payout is listed with its transaction.",
        tag: "Read from the chain",
      },
    ],
  },
  streaks: {
    title: (
      <>
        Hold longer. <em>Weigh more.</em>
      </>
    ),
    lead: "Your weight is your bag times your multiplier, and the multiplier grows by the minute. No lock and no staking: the chain already knows when you last sold. Sell any of it and the clock starts over.",
  },
  end: {
    title: (
      <>
        Start the <em>clock</em>.
      </>
    ),
    lead: "Name, ticker, image. Every coin here pays its holders by tenure from the first trade.",
    button: "Launch a coin",
  },

  launch: {
    title: (
      <>
        Launch a coin on <em>TENURE</em>.
      </>
    ),
    lead: "Name, ticker, image. Your coin launches on Raydium LaunchLab, and its fees go back to its holders by tenure from the first trade.",
    curveNote: "LaunchLab's standard curve. At graduation the coin moves to Raydium and the LP is burned.",
    done: "Live. The clock is running.",
    tickerPlaceholder: "TICKER",
  },
  explore: {
    title: (
      <>
        Every coin, ranked by <em>tenure</em>.
      </>
    ),
    lead: "Sort by tenure to see which coins have holders who stay, and which ones only get flipped.",
  },
  rewards: {
    title: (
      <>
        Paid to the ones <em>who stay</em>.
      </>
    ),
    lead: "Each coin's share of the fees goes back to its holders by tenure, sent from the TENURE treasury in rounds. Every round is announced on X first, and every payout is listed below with its transaction.",
    steps: [
      {
        title: "Fees collect",
        text: (
          <>
            Every trade pays <Fee /> to the platform. <HolderShare /> of it is kept for that coin's holders.
          </>
        ),
      },
      { title: "Weights are read", text: "Bag × multiplier for every holder, read from the chain when the round is cut." },
      { title: "Rounds are sent", text: "From the treasury, announced on X first, and listed here with the transaction." },
    ],
    extra: <SampleRound />,
  },
  coin: {
    ours: "On the clock",
    tokenNote: (
      <>
        <b>TENURE's own coin.</b> It trades on Raydium LaunchLab. The platform's share of every fee buys back $TENURE, and its holders are paid by tenure like every
        coin here.
      </>
    ),
    proofNote: (
      <>
        <b>Proof launch.</b> The first coin launched on TENURE's platform, kept live to show the launch and the tenure board working. It is not the $TENURE coin.
      </>
    ),
    notOurs: "This coin is on LaunchLab but was not launched on TENURE, so its holders are not paid by tenure.",
    board: {
      title: "Tenure board",
      hint: "The biggest holders right now. Weight is bag × multiplier, and the multiplier grows with how long each token has been held. Payouts follow the weight.",
      share: "Share of payouts",
    },
  },
  docs: {
    title: (
      <>
        How <em>tenure</em> works.
      </>
    ),
    lead: "Every rule on one page. The weights here come from the same code the holder board uses.",
    curve: {
      title: "The standard LaunchLab curve.",
      body: (
        <>
          <p>
            Every coin on TENURE launches on Raydium LaunchLab's own curve. It opens at <OpenSol /> and graduates at <GradSol /> after raising <Raise />, then trades on
            Raydium with the LP burned.
          </p>
          <p>TENURE doesn't change the curve. It changes who the fees go to.</p>
        </>
      ),
    },
    faq: [
      {
        q: "How is my share worked out?",
        a: (
          <>
            Your bag times your multiplier, divided by the same for every holder of that coin. The multiplier starts at 1× and grows by the minute to <MaxMult /> after{" "}
            <FullH />.
          </>
        ),
      },
      {
        q: "What resets the clock?",
        a: "Any sell or transfer out of your wallet, partial ones included. Buying more doesn't reset it: new tokens start a clock of their own, so a late top-up can't borrow the time you already held.",
      },
      {
        q: "What is a coin's tenure?",
        a: (
          <>
            Two numbers: the average time its holders have held, weighted by bag, and the share of supply held for more than <LongH />. High tenure means fewer flippers
            waiting to sell into you.
          </>
        ),
      },
      {
        q: "When are payouts sent?",
        a: "In rounds from the TENURE treasury, each one announced on X before it goes out and listed on the rewards page with its transaction. Until there is volume, the round shown there uses sample numbers and says so.",
      },
      {
        q: "Do I need to lock or stake?",
        a: "No. Your hold time is read from the chain, so your tokens stay in your wallet and you can sell any time. Selling only resets your clock.",
      },
      {
        q: "Where does $TENURE trade?",
        a: "On Raydium LaunchLab. The platform's share of every fee buys back $TENURE, and its holders are paid by tenure like every coin here.",
      },
    ],
    extra: [
      {
        id: "tenure",
        title: "Every coin has a tenure.",
        body: (
          <>
            <p>
              Each coin here gets two numbers, read from the chain for its biggest holders: the <b>average hold</b>, weighted by bag, and the share of their tokens{" "}
              <b>held over {FEATURES.longHoldHours} hours</b>. They sit on every coin card and coin page, and explore sorts by them.
            </p>
            <p>
              A hold is measured from each wallet's last sell or transfer out. Tokens bought after that carry their own clock, so a late top-up counts as new. High tenure
              means holders who stay. Low tenure means a coin that mostly gets flipped.
            </p>
          </>
        ),
      },
      {
        id: "fees",
        title: "Where the fees go",
        body: (
          <>
            <p>
              A trade on the curve pays <TotalFee /> in all. LaunchLab keeps its own <ProtocolFee />. The other <Fee /> goes to the TENURE platform: <HolderFee /> of every trade is
              paid back to that coin's holders by tenure, and <BuybackFee /> buys back $TENURE.
            </p>
            <p>Payouts are sent from the treasury in rounds, announced on X first. Every payout is listed on the rewards page with its transaction.</p>
          </>
        ),
      },
    ],
  },
  og: {
    lead: (
      <>
        Fees paid to holders by bag × hold time.
        <br />
        <b>
          1× to <MaxMult /> in <FullH />. A sell resets the clock.
        </b>
      </>
    ),
    chips: [
      <>
        <i>
          <HolderShare />
        </i>{" "}
        to holders
      </>,
    ],
  },
};
