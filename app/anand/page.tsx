import { Disclaimer, EquityChart, Stat, tone } from "@/components/ui";
import { PILOT } from "@/lib/config";
import { loadView, money, pctText, signed, stats } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Anand() {
  const v = await loadView();
  const s = stats(v);
  const closed = v.trades.filter((t) => t.status === "closed");
  const best = [...closed].sort((a, b) => (b.pnlPct ?? 0) - (a.pnlPct ?? 0))[0];
  const worst = [...closed].sort((a, b) => (a.pnlPct ?? 0) - (b.pnlPct ?? 0))[0];
  const headline =
    s.closedCount === 0
      ? `The system is running. ${s.openCount} position(s) are open and none has closed yet.`
      : `${s.closedCount} trade(s) completed, ${s.wins} won and ${s.losses} lost. The portfolio is ${s.totalPl >= 0 ? "up" : "down"} ${money(Math.abs(s.totalPl))} (${pctText(s.totalPlPct)}).`;
  const ok = s.largestPositionPct <= 10 && v.snapshot.cash >= 0;
  return (
    <>
      <div className="hero">
        <h1>Mr Anand: how the portfolio is doing</h1>
        <p>{headline}</p>
      </div>
      <section className="grid g4">
        <Stat label="Portfolio value" value={money(v.snapshot.equity)} sub={`started at ${money(PILOT.startingCash, 0)}`} />
        <Stat label="Gain or loss" value={signed(s.totalPl)} sub={pctText(s.totalPlPct)} tone={tone(s.totalPl)} />
        <Stat label="Trades completed" value={`${s.closedCount} of ${PILOT.minCompletedTrades}`} sub={closed.length ? `${s.winRate.toFixed(0)}% won` : "none closed yet"} />
        <Stat label="Cost to run" value={money(v.costTotal, 2)} sub="AI usage so far" />
      </section>
      <section><h2>Portfolio over time</h2><EquityChart history={v.history} start={PILOT.startingCash} /></section>
      <section className="grid g2">
        <div className="card">
          <h3>Safety rules</h3>
          <p className={ok ? "gain" : "loss"}><strong>{ok ? "All rules are being kept." : "A rule needs attention."}</strong></p>
          <p className="muted">Largest single stock: {s.largestPositionPct.toFixed(1)}% of the portfolio (limit 10%).<br />Cash kept: {s.cashPct.toFixed(1)}% of the portfolio.<br />Every position is sold within three trading days.</p>
        </div>
        <div className="card">
          <h3>Best and worst so far</h3>
          {closed.length ? (
            <p className="muted">
              Best: <strong>{best.symbol}</strong> <span className="gain">{pctText(best.pnlPct ?? 0)}</span><br />
              Worst: <strong>{worst.symbol}</strong> <span className="loss">{pctText(worst.pnlPct ?? 0)}</span>
            </p>
          ) : <p className="muted">No trade has closed yet.</p>}
        </div>
      </section>
      <section>
        <h2>What it holds now</h2>
        {v.snapshot.positions.length ? (
          <div className="grid g3">{v.snapshot.positions.map((p) => (
            <div className="card" key={p.symbol}><h3>{p.symbol}</h3><div className="muted">{money(p.marketValue, 0)} · {((p.marketValue / v.snapshot.equity) * 100).toFixed(1)}% of the portfolio</div><div className={tone(p.unrealizedPl)}>{signed(p.unrealizedPl)} ({pctText(p.unrealizedPlPct)})</div></div>
          ))}</div>
        ) : <div className="empty">Nothing is held at the moment.</div>}
      </section>
      <p className="note">For every trade, its reason and its news link, see the <a href="/karthik">full record</a>.</p>
      <Disclaimer />
    </>
  );
}
