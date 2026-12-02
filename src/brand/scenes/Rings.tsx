// Direction B: every holder is a ring that closes over 24 hours. A closed ring is the max multiplier.
// A sell winds the ring back to zero. The legend beside it is the board: held, weight and share of fees.

import { MAX_MULT } from "../../../shared/curve";
import { useReducedMotion, useVisible } from "../../lib/hooks";
import { SHOT } from "../../lib/preview";
import { FULL_H, hm, mult, useHoldSim } from "../sim";

const C = 190;
const W = 15;
const GAP = 4.5;
const R0 = 176;

export default function Rings({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const frozen = SHOT || reduce;
  const { ref, visible } = useVisible<HTMLDivElement>();
  const { rows, stats, sellYou, sold } = useHoldSim({ speed: 900, frozen, visible });
  const you = rows.find((r) => r.you)!;

  return (
    <div ref={ref} className={`rg ${className}`}>
      <div className="rg-card">
        <div className="rg-dial">
          <svg viewBox="0 0 380 380" aria-hidden="true">
            {rows.map((r, i) => {
              const rad = R0 - i * (W + GAP);
              const circ = 2 * Math.PI * rad;
              const f = Math.min(1, r.hold / FULL_H);
              const s = sold(r);
              return (
                <g key={r.id} className={`ring k${i}${s ? " is-sold" : ""}${f >= 1 ? " is-closed" : ""}`}>
                  <circle cx={C} cy={C} r={rad} className="ring-t" strokeWidth={W} />
                  <circle
                    cx={C}
                    cy={C}
                    r={rad}
                    className="ring-a"
                    strokeWidth={W}
                    strokeDasharray={`${Math.max(0.001, circ * f).toFixed(1)} ${circ.toFixed(1)}`}
                    transform={`rotate(-90 ${C} ${C})`}
                  />
                </g>
              );
            })}
          </svg>
          <div className="rg-c">
            <span className="rg-k">Tenure</span>
            <b className="rg-v">{hm(stats.avg).replace(":", "h ")}m</b>
            <span className="rg-l">average hold</span>
          </div>
        </div>
        <div className="rg-side">
          <div className="rg-side-h">
            <span className="rg-title">Holders · example coin</span>
            <span className="rg-note">simulated, 1 s = 15 min</span>
          </div>
          <div className="rg-list">
            {rows.map((r, i) => {
              const s = sold(r);
              const closed = r.hold >= FULL_H;
              return (
                <div className={`rg-row k${i}${r.you ? " is-you" : ""}${s ? " is-sold" : ""}`} key={r.id}>
                  <i className="rg-sw" />
                  <span className="rg-w">{r.you ? "You" : r.addr}</span>
                  <span className="rg-h">{s ? `Sold ${r.soldPct}% · reset` : closed ? "Ring closed" : `${hm(r.hold)} held`}</span>
                  <span className="rg-x">{mult(r.hold).toFixed(1)}×</span>
                  <span className="rg-s">{(stats.share[i] * 100).toFixed(1)}%</span>
                </div>
              );
            })}
          </div>
          <div className="rg-foot">
            <button type="button" className="rg-sell" onClick={sellYou}>
              Sell half your bag
            </button>
            <span>
              {sold(you) ? (
                "Your ring is back at zero."
              ) : (
                <>
                  A closed ring is <b>{MAX_MULT}×</b>. Any sell winds it back.
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
