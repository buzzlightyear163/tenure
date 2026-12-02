import { PublicKey } from "@solana/web3.js";
import { DAY, HOUR, SUPPLY_TOKENS, WATCH, streakMult } from "../../shared/curve";
import { FEATURES } from "../../shared/brand";
import type { CoinRow } from "./coins";
import { AUTH, type Scan, saveScan, tokenDeltas } from "./scan";
import { PUBLIC_RPC, rpcBatch } from "./solana";
import { putJson, readJson } from "./store";

// The airdrop board for one coin: biggest holders, how long each has held without selling, and who is left outside.

export type Holder = {
  wallet: string;
  tokens: number;
  share: number;
  streakSecs: number | null; // time since this wallet last sent or sold any of the coin
  streakExact: boolean;
  ageSecs: number | null; // average age of the tokens it holds now (with FEATURES.holdLots, later buys are younger)
  longTokens: number; // tokens held longer than FEATURES.longHoldHours
  mult: number; // effective multiplier: weight / tokens
  weight: number;
  airdropShare: number;
  excluded: null | "bundled" | "first-block-fresh" | "creator-flagged" | "program";
};

// A coin's tenure: how long its holders have held, weighted by bag, and the share held over FEATURES.longHoldHours.
// Measured on the biggest holders whose history was read; pools and programs are left out.
export type Tenure = { at: number; avgSecs: number | null; longShare: number | null; measured: number };

export function tenureOf(list: Holder[]): Tenure {
  const m = list.filter((h) => h.excluded !== "program" && h.ageSecs != null && h.tokens > 0);
  const tok = m.reduce((a, h) => a + h.tokens, 0);
  if (!m.length || tok <= 0) return { at: Date.now(), avgSecs: null, longShare: null, measured: 0 };
  return {
    at: Date.now(),
    avgSecs: m.reduce((a, h) => a + h.tokens * (h.ageSecs ?? 0), 0) / tok,
    longShare: m.reduce((a, h) => a + h.longTokens, 0) / tok,
    measured: m.length,
  };
}

type Sig = { signature: string; slot: number; blockTime: number | null; err: unknown };

function onCurve(addr: string) {
  try {
    return PublicKey.isOnCurve(new PublicKey(addr).toBytes());
  } catch {
    return false;
  }
}

export type Holders = { at: number; list: Holder[]; tenure?: Tenure; unavailable?: boolean };

export async function loadHolders(coin: CoinRow, scan: Scan | null): Promise<Holders> {
  const now = Math.floor(Date.now() / 1000);
  const [largest] = await rpcBatch<{ value: { address: string; uiAmount: number | null }[] }>([
    { method: "getTokenLargestAccounts", params: [coin.mint, { commitment: "confirmed" }] },
  ]);
  if (!largest) return { at: Date.now(), list: [], unavailable: true };
  const accts = (largest.value || []).filter((a) => (a.uiAmount || 0) > 0).slice(0, 20);
  if (!accts.length) return { at: Date.now(), list: [] };
  const [multi] = await rpcBatch<{ value: any[] }>([{ method: "getMultipleAccounts", params: [accts.map((a) => a.address), { encoding: "jsonParsed" }] }]);
  const owners = (multi?.value || []).map((v) => v?.data?.parsed?.info?.owner as string | undefined);

  // merge token accounts per owner
  const byOwner = new Map<string, { tokens: number; accounts: string[] }>();
  accts.forEach((a, i) => {
    const o = owners[i];
    if (!o) return;
    const cur = byOwner.get(o) || { tokens: 0, accounts: [] };
    cur.tokens += a.uiAmount || 0;
    cur.accounts.push(a.address);
    byOwner.set(o, cur);
  });

  const coinAgeDays = coin.createdAt ? (Date.now() - coin.createdAt) / 1000 / DAY : 0;
  const exclusionsLive = coinAgeDays < WATCH.exclusionDays;
  const buyers = new Map((scan?.buyersList || []).map((b) => [b.wallet, b]));

  const holders: (Holder & { account: string })[] = [];
  for (const [wallet, v] of byOwner) {
    let excluded: Holder["excluded"] = null;
    if (wallet === AUTH || !onCurve(wallet)) excluded = "program";
    else if (exclusionsLive) {
      const b = buyers.get(wallet);
      if (b?.bundled) excluded = "bundled";
      else if (b?.firstBlock && b.flags.includes("fresh-wallet")) excluded = "first-block-fresh";
      else if (wallet === coin.creator && scan?.creatorFlag) excluded = "creator-flagged";
    }
    holders.push({
      wallet,
      account: v.accounts[0],
      tokens: v.tokens,
      share: v.tokens / SUPPLY_TOKENS,
      streakSecs: null,
      streakExact: false,
      ageSecs: null,
      longTokens: 0,
      mult: 1,
      weight: 0,
      airdropShare: 0,
      excluded,
    });
  }
  holders.sort((a, b) => b.tokens - a.tokens);

  // Hold time: read each wallet's token account history back to its last outflow (a sell or a transfer out).
  // With FEATURES.holdLots every buy since then is a lot with its own age, so a late top-up starts a clock of its own.
  const live = holders.filter((h) => h.excluded !== "program").slice(0, PUBLIC_RPC ? 8 : 12);
  const sigLimit = PUBLIC_RPC ? 9 : 16;
  const rounds = PUBLIC_RPC ? 2 : 3;
  const sigLists = await rpcBatch<Sig[]>(live.map((h) => ({ method: "getSignaturesForAddress", params: [h.account, { limit: sigLimit }] })));
  const pending = live.map((h, i) => ({
    h,
    sigs: (sigLists[i] || []).filter((s) => !s.err),
    idx: 0,
    done: false,
    lots: [] as { amt: number; at: number }[],
  }));
  for (let round = 0; round < rounds; round++) {
    const todo = pending.filter((p) => !p.done && p.idx < p.sigs.length);
    if (!todo.length) break;
    const reqs: { p: (typeof pending)[number]; sig: Sig }[] = [];
    for (const p of todo) for (const s of p.sigs.slice(p.idx, p.idx + 4)) reqs.push({ p, sig: s });
    const txs = await rpcBatch<any>(
      reqs.map((r) => ({ method: "getTransaction", params: [r.sig.signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: 0 }] })),
    );
    for (const p of todo) {
      const mine = reqs.map((r, i) => ({ r, tx: txs[i] })).filter((x) => x.r.p === p);
      for (const { r, tx } of mine) {
        const d = tx ? (tokenDeltas(tx, coin.mint).get(p.h.wallet) ?? 0) : 0;
        if (d < -1e-6) {
          p.h.streakSecs = Math.max(0, now - (r.sig.blockTime ?? now));
          p.h.streakExact = true;
          p.done = true;
          break;
        }
        if (d > 1e-6) p.lots.push({ amt: d, at: r.sig.blockTime ?? now });
      }
      p.idx += 4;
    }
  }
  const longSecs = FEATURES.longHoldHours * HOUR;
  for (const p of pending) {
    const h = p.h;
    if (!p.done) {
      if (!p.sigs.length) continue;
      const checked = p.sigs.slice(0, Math.min(p.idx, p.sigs.length));
      const oldest = checked[checked.length - 1];
      h.streakSecs = oldest?.blockTime ? Math.max(0, now - oldest.blockTime) : null;
      // exact only when the whole history of the account was checked
      h.streakExact = p.sigs.length < sigLimit && p.idx >= p.sigs.length;
    }
    if (h.streakSecs == null) continue;
    if (!FEATURES.holdLots) {
      h.ageSecs = h.streakSecs;
      h.mult = streakMult(h.streakSecs);
      h.longTokens = h.streakSecs >= longSecs ? h.tokens : 0;
      continue;
    }
    // Tokens from buys seen since the last outflow carry their own age; the rest has been held since then (or longer).
    let left = h.tokens;
    let units = 0,
      ageSum = 0,
      long = 0;
    for (const lot of p.lots) {
      const amt = Math.min(lot.amt, left);
      if (amt <= 0) break;
      const age = Math.max(0, now - lot.at);
      units += amt * streakMult(age);
      ageSum += amt * age;
      if (age >= longSecs) long += amt;
      left -= amt;
    }
    if (left > 0) {
      units += left * streakMult(h.streakSecs);
      ageSum += left * h.streakSecs;
      if (h.streakSecs >= longSecs) long += left;
    }
    h.mult = h.tokens > 0 ? units / h.tokens : 1;
    h.ageSecs = h.tokens > 0 ? ageSum / h.tokens : null;
    h.longTokens = long;
  }

  let total = 0;
  for (const h of holders) {
    h.weight = h.excluded ? 0 : h.tokens * h.mult;
    total += h.weight;
  }
  for (const h of holders) h.airdropShare = total > 0 ? h.weight / total : 0;

  // A creator who sold most of the dev buy is left out of creator airdrops.
  if (scan && scan.devBuy > 0) {
    let holds: number = byOwner.get(coin.creator)?.tokens ?? -1;
    if (holds < 0) {
      const [res] = await rpcBatch<{ value: any[] }>([{ method: "getTokenAccountsByOwner", params: [coin.creator, { mint: coin.mint }, { encoding: "jsonParsed" }] }]);
      holds = (res?.value || []).reduce((s, a) => s + Number(a?.account?.data?.parsed?.info?.tokenAmount?.uiAmount || 0), 0);
    }
    const sold = holds < scan.devBuy * (1 - WATCH.devSoldShare);
    const flag = scan.creatorFlag === "funded-bundle" ? "funded-bundle" : sold ? "sold-dev-buy" : null;
    if (scan.devHolds !== holds || scan.creatorFlag !== flag) {
      scan.devHolds = holds;
      scan.creatorFlag = flag;
      if (scan.state === "final") await saveScan(scan);
    }
  }

  const list = holders.map(({ account: _a, ...h }) => h);
  return { at: Date.now(), list, tenure: FEATURES.tenure ? tenureOf(list) : undefined };
}

// Reads the board fresh and stores it, with the coin's tenure next to it for explore.
export async function refreshHolders(coin: CoinRow, scan: Scan | null): Promise<Holders> {
  const stored = await readJson<Holders>(`holders/${coin.mint}.json`);
  const fresh = await loadHolders(coin, scan);
  if (fresh.list.length) {
    await putJson(`holders/${coin.mint}.json`, fresh);
    if (fresh.tenure) await putJson(`tenure/${coin.mint}.json`, fresh.tenure);
    return fresh;
  }
  return stored ?? fresh;
}
