// A sample payout round on the rewards page: how one coin's fees are cut between its holders by tenure.
// Example numbers, labelled as such, until there is volume. Weights come from the same streakMult() as the real board.

import { Panel, Pill } from "../components/Bits";
import { pctText } from "../components/Live";
import { HOUR, streakMult } from "../../shared/curve";
import { BRAND, ECON, TENURE } from "../../shared/brand";
import { pct, sol, span } from "../lib/format";
import "./tenure.css";

const FEES = 4.2; // SOL collected for one coin in the example round

const ROWS: { w: string; bag: number; h: number; out?: string }[] = [
  { w: "7Qm2…kP4a", bag: 4.8, h: 31 },
  { w: "9xTe…Wd1L", bag: 3.1, h: 20.5 },
  { w: "Hs4p…2nZq", bag: 6.2, h: 7.8 },
  { w: "Cw8R…Yv7e", bag: 1.4, h: 3.1 },
  { w: "Fz1Y…cQ8w", bag: 5.4, h: 0.2 },
  { w: "2bNq…Lr5x", bag: 3.0, h: 9, out: "Bundled" },
];

export default function SampleRound() {
  const pot = FEES * TENURE.holderShare;
  const rows = ROWS.map((r) => ({ ...r, m: r.out ? 0 : streakMult(r.h * HOUR) }));
  const total = rows.reduce((a, r) => a + r.bag * r.m, 0);
  return (
    <Panel title="How a round is cut" aside={<Pill>Sample numbers</Pill>} className="sample-round">
      <p className="hint">
        One coin, one round, with example numbers. Real rounds are listed in the receipts below, each with its transaction, once there is volume.
      </p>
      <dl className="sr-sum">
        <div>
          <dt>Fees in the round</dt>
          <dd className="mono">{sol(FEES, 2)}</dd>
          <span className="dim">about {sol(FEES / ECON.platformFee, 0)} of trading</span>
        </div>
        <div>
          <dt>To the coin's holders · {pctText(TENURE.holderShare)}</dt>
          <dd className="mono hl">{sol(pot, 2)}</dd>
          <span className="dim">split by bag × multiplier</span>
        </div>
        <div>
          <dt>Buys back ${BRAND.ticker}</dt>
          <dd className="mono">{sol(FEES - pot, 2)}</dd>
          <span className="dim">the rest of the platform fee</span>
        </div>
      </dl>
      <div className="table-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Wallet</th>
              <th className="r">Bag</th>
              <th className="r">Held</th>
              <th className="r">Weight</th>
              <th className="r">Share</th>
              <th className="r">Gets</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const share = r.out ? 0 : (r.bag * r.m) / total;
              return (
                <tr key={r.w} className={r.out ? "out" : ""}>
                  <td>
                    <span className="mono">{r.w}</span> {r.out && <Pill tone="down">{r.out} · left out</Pill>}
                  </td>
                  <td className="r mono">{r.bag.toFixed(1)}%</td>
                  <td className="r mono">{span(r.h * HOUR)}</td>
                  <td className="r mono">{r.out ? "–" : `${Number(r.m.toFixed(2))}×`}</td>
                  <td className="r mono">{pct(share, 1)}</td>
                  <td className="r mono">{r.out ? "0" : sol(pot * share, 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="hint small">
        The newest bag here is one of the biggest, but bought twelve minutes before the round it gets less than half of what a smaller bag held for twenty hours
        gets.
      </p>
    </Panel>
  );
}
