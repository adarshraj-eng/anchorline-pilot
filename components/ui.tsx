import type { ReactNode } from "react";
import { istLabel } from "@/lib/time";
import { money, pctText, signed } from "@/lib/view";
import type { Snapshot, Trade } from "@/lib/types";

export function Stat({ label, value, sub, tone }: { label: string; value: ReactNode; sub?: ReactNode; tone?: "gain" | "loss" }) {
  return (
    <div className="card stat">
      <div className="label">{label}</div>
      <div className={`value ${tone ?? ""}`}>{value}</div>
      {sub ? <div className="sub">{sub}</div> : null}
    </div>
  );
}

export const tone = (n: number) => (n > 0 ? "gain" : n < 0 ? "loss" : undefined);

export function EquityChart({ history, start }: { history: Snapshot[]; start: number }) {
  const pts = history.filter((h) => h.equity > 0);
  if (pts.length < 2) return <div className="empty">The line chart appears once the system has taken a few readings.</div>;
  const W = 900, H = 200, P = 28;
  const ys = pts.map((p) => p.equity);
  const lo = Math.min(start, ...ys) * 0.999, hi = Math.max(start, ...ys) * 1.001;
  const x = (i: number) => P + (i / (pts.length - 1)) * (W - P * 2);
  const y = (v: number) => H - P - ((v - lo) / (hi - lo || 1)) * (H - P * 2);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.equity).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1].equity;
  return (
    <div className="card">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Portfolio value over time">
        <line x1={P} x2={W - P} y1={y(start)} y2={y(start)} stroke="#c9c3b4" strokeDasharray="4 4" />
        <text x={W - P} y={y(start) - 6} textAnchor="end" fontSize="12" fill="#5c6773">start {money(start, 0)}</text>
        <path d={path} fill="none" stroke={last >= start ? "#1a7a4c" : "#b3342f"} strokeWidth="2.2" />
        <text x={P} y={H - 6} fontSize="12" fill="#5c6773">{istLabel(pts[0].at)}</text>
        <text x={W - P} y={H - 6} textAnchor="end" fontSize="12" fill="#5c6773">{istLabel(pts[pts.length - 1].at)}</text>
      </svg>
    </div>
  );
}

export function TradeTable({ trades, share = 1, detail = true }: { trades: Trade[]; share?: number; detail?: boolean }) {
  if (!trades.length) return <div className="empty">No trades yet. The system trades only when a specific news event passes its rules.</div>;
  const rows = [...trades].sort((a, b) => (a.entryAt < b.entryAt ? 1 : -1));
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Stock</th>
            <th>Bought</th>
            {detail ? <th>Why we bought it</th> : null}
            <th className="num">{share === 1 ? "Shares" : "Your shares"}</th>
            <th className="num">In / out</th>
            <th className="num">Result</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td>
                <strong>{t.symbol}</strong>
                <div><span className={`pill ${t.status === "closed" ? "closed" : ""}`}>{t.status === "open" ? "held" : "sold"}</span></div>
              </td>
              <td>{istLabel(t.entryAt)}</td>
              {detail ? (
                <td className="why">
                  {t.rationale}
                  <small>
                    <a href={t.news.url} target="_blank" rel="noreferrer">{t.news.headline.slice(0, 110)}</a> ({t.news.source})
                  </small>
                  {t.status === "closed" && t.exitReason ? <small>Sold: {t.exitReason}. {t.lesson}</small> : null}
                </td>
              ) : null}
              <td className="num">{(t.qty * share).toFixed(share === 1 ? 0 : 2)}</td>
              <td className="num">
                {money(t.entryPrice)}
                {t.exitPrice ? <> / {money(t.exitPrice)}</> : null}
              </td>
              <td className={`num ${tone(t.pnl ?? t.pnlPct ?? 0) ?? ""}`}>
                {t.status === "closed" ? (
                  <>
                    {signed((t.pnl ?? 0) * share)}
                    <div>{pctText(t.pnlPct ?? 0)}</div>
                  </>
                ) : (
                  <span className="muted">open{t.pnlPct !== undefined ? ` (${pctText(t.pnlPct)})` : ""}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Disclaimer() {
  return <footer>Practice account with pretend money, run as a learning exercise. Nothing here is investment advice. The families and their shares are illustrative.</footer>;
}
