// The hold clock simulation behind TENURE's hero scenes: an example coin's holders, their hold time,
// weight (bag × multiplier from the same streakMult() the holder board uses) and share of fees.
// Now and then a wallet sells part of its bag and its clock goes back to zero. The visitor has a row of their own and can sell too.

import { useEffect, useMemo, useState } from "react";
import { HOUR, MAX_MULT, streakMult } from "../../shared/curve";
import { FEATURES, STREAK_TIERS } from "../../shared/brand";

export type Row = { id: number; addr: string; you?: boolean; bag: number; hold: number; soldAt: number | null; soldPct: number };

export const FULL_H = STREAK_TIERS[STREAK_TIERS.length - 1].hours;
export const FLASH = 2600; // ms a "sold" state stays visible
export const mult = (h: number) => streakMult(h * HOUR);
export const progress = (h: number) => (mult(h) - 1) / (MAX_MULT - 1);
export const hm = (h: number) => {
  const m = Math.floor(h * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const START: Omit<Row, "id">[] = [
  { addr: "YOU", you: true, bag: 2.0, hold: 6.2, soldAt: null, soldPct: 0 },
  { addr: "7Qm2…kP4a", bag: 4.8, hold: 31.4, soldAt: null, soldPct: 0 },
  { addr: "9xTe…Wd1L", bag: 3.1, hold: 20.5, soldAt: null, soldPct: 0 },
  { addr: "Hs4p…2nZq", bag: 6.2, hold: 7.8, soldAt: null, soldPct: 0 },
  { addr: "Cw8R…Yv7e", bag: 1.4, hold: 3.1, soldAt: null, soldPct: 0 },
  { addr: "4kLd…pR9s", bag: 2.6, hold: 1.2, soldAt: null, soldPct: 0 },
  { addr: "Fz1Y…cQ8w", bag: 5.4, hold: 0.05, soldAt: null, soldPct: 0 },
];

// speed: simulated seconds per real second. frozen: a still frame for screenshots and reduced motion.
export function useHoldSim({ speed, frozen, visible, count = START.length }: { speed: number; frozen: boolean; visible: boolean; count?: number }) {
  const [rows, setRows] = useState<Row[]>(() =>
    START.slice(0, count).map((r, i) => (frozen && r.addr.startsWith("Cw8R") ? { ...r, id: i, hold: 0.01, soldAt: 1, soldPct: 40, bag: 0.84 } : { ...r, id: i })),
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (frozen || !visible) return;
    const every = 250;
    const t = setInterval(() => {
      const dh = (every / 1000) * (speed / 3600);
      setNow(Date.now());
      setRows((rs) => rs.map((r) => ({ ...r, hold: r.hold + dh })));
    }, every);
    return () => clearInterval(t);
  }, [frozen, visible, speed]);

  // Someone sells part of their bag every few seconds. Wallets with more time on the clock are picked more often.
  useEffect(() => {
    if (frozen || !visible) return;
    let to: ReturnType<typeof setTimeout>;
    const next = () => {
      to = setTimeout(
        () => {
          setRows((rs) => {
            const pool = rs.flatMap((r, i) => (!r.you && r.hold > 0.4 ? Array(1 + Math.round(r.hold / 4)).fill(i) : []));
            if (!pool.length) return rs;
            const i = pool[Math.floor(Math.random() * pool.length)];
            const cut = [25, 40, 50, 60][Math.floor(Math.random() * 4)];
            return rs.map((r, j) =>
              j === i ? { ...r, hold: 0, soldAt: Date.now(), soldPct: cut, bag: Math.max(0.5, r.bag * (1 - cut / 100) + (r.bag < 1 ? 2 : 0)) } : r,
            );
          });
          next();
        },
        5400 + Math.random() * 3400,
      );
    };
    next();
    return () => clearTimeout(to);
  }, [frozen, visible]);

  // The visitor sells half their bag: their clock starts over.
  const sellYou = () =>
    setRows((rs) => rs.map((r) => (r.you ? { ...r, hold: 0, soldAt: Date.now(), soldPct: 50, bag: r.bag > 0.3 ? r.bag / 2 : 2 } : r)));

  const stats = useMemo(() => {
    const w = rows.map((r) => r.bag * mult(r.hold));
    const total = w.reduce((a, b) => a + b, 0);
    const bags = rows.reduce((a, r) => a + r.bag, 0);
    return {
      share: w.map((v) => v / total),
      avg: rows.reduce((a, r) => a + r.bag * r.hold, 0) / bags,
      long: rows.filter((r) => r.hold >= FEATURES.longHoldHours).reduce((a, r) => a + r.bag, 0) / bags,
    };
  }, [rows]);

  const sold = (r: Row) => r.soldAt != null && (frozen || now - r.soldAt < FLASH);
  return { rows, stats, sellYou, sold };
}
