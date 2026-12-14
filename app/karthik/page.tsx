import { Disclaimer, EquityChart, Stat, TradeTable, tone } from "@/components/ui";
import { PILOT } from "@/lib/config";
import { istLabel } from "@/lib/time";
import { loadView, money, pctText, signed, stats } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Karthik() {
  const v = await loadView();
  const s = stats(v);
  const sources = Object.entries(v.sources).sort((a, b) => b[1].weight - a[1].weight);
  return (
    <>
      <div className="hero">
        <h1>Karthik: every trade, every reason, every cost</h1>
        <p>The full record. Each trade shows why it was made, the news behind it and how it ended.</p>
      </div>
      <section className="grid g4">
        <Stat label="Portfolio value" value={money(v.snapshot.equity)} sub={`cash ${money(v.snapshot.cash, 0)} (${s.cashPct.toFixed(1)}%)`} />
        <Stat label="Total gain or loss" value={signed(s.totalPl)} sub={pctText(s.totalPlPct)} tone={tone(s.totalPl)} />
        <Stat label="Completed trades" value={`${s.closedCount} / ${PILOT.minCompletedTrades}`} sub={`${s.wins} won, ${s.losses} lost`} />
        <Stat label="Largest position" value={`${s.largestPositionPct.toFixed(1)}%`} sub="cap is 10%" tone={s.largestPositionPct > 10 ? "loss" : undefined} />
      </section>
      <section><h2>Portfolio over time</h2><EquityChart history={v.history} start={PILOT.startingCash} /></section>

      <section>
        <h2>Held right now</h2>
        {v.snapshot.positions.length ? (
          <div className="scroll"><table><thead><tr><th>Stock</th><th className="num">Shares</th><th className="num">Bought at</th><th className="num">Now</th><th className="num">Value</th><th className="num">Share of portfolio</th><th className="num">Gain</th></tr></thead>
            <tbody>{v.snapshot.positions.map((p) => (
              <tr key={p.symbol}><td><strong>{p.symbol}</strong></td><td className="num">{p.qty}</td><td className="num">{money(p.avgEntry)}</td><td className="num">{money(p.price)}</td><td className="num">{money(p.marketValue, 0)}</td><td className="num">{((p.marketValue / v.snapshot.equity) * 100).toFixed(1)}%</td><td className={`num ${tone(p.unrealizedPl) ?? ""}`}>{signed(p.unrealizedPl)} ({pctText(p.unrealizedPlPct)})</td></tr>
            ))}</tbody></table></div>
        ) : <div className="empty">Nothing is held at the moment.</div>}
      </section>

      <section><h2>All trades</h2><TradeTable trades={v.trades} /></section>

      <section>
        <h2>What it has learned about its sources</h2>
        {sources.length ? (
          <div className="scroll"><table><thead><tr><th>Source</th><th className="num">Trust (starts at 1.00)</th><th className="num">Closed trades</th><th className="num">Won</th><th className="num">Lost</th><th className="num">Average result</th></tr></thead>
            <tbody>{sources.map(([k, x]) => (
              <tr key={k}><td>{k}</td><td className="num">{x.weight.toFixed(2)}</td><td className="num">{x.trades}</td><td className="num">{x.wins}</td><td className="num">{x.losses}</td><td className={`num ${tone(x.totalPnlPct) ?? ""}`}>{pctText(x.totalPnlPct / Math.max(1, x.trades))}</td></tr>
            ))}</tbody></table></div>
        ) : <div className="empty">No trade has closed yet. When one does, the source behind it is scored here, and trusted more or less from then on.</div>}
        <p className="note">A source the system trusts more gets bigger positions; one it stops trusting is dropped.</p>
      </section>

      <section>
        <h2>Instructions received</h2>
        {v.instructions.length ? (
          <div className="scroll"><table><thead><tr><th>When</th><th>What was asked</th><th>Followed?</th></tr></thead>
            <tbody>{[...v.instructions].reverse().map((i) => (
              <tr key={i.id}><td>{istLabel(i.receivedAt)}</td><td>{i.summary}<small className="muted" style={{display:"block"}}>{i.subject}</small></td><td>{i.applied ? <span className="pill">applied</span> : <span className="pill closed">noted</span>}</td></tr>
            ))}</tbody></table></div>
        ) : <div className="empty">No emails from Karthik yet. Changes sent to the system mailbox are applied on its next check, within minutes.</div>}
      </section>

      <section>
        <h2>What it costs to run</h2>
        <div className="scroll"><table><thead><tr><th>US trading day</th><th className="num">AI calls</th><th className="num">Cost</th></tr></thead>
          <tbody>{v.costByDay.map((c) => (<tr key={c.day}><td>{c.day}</td><td className="num">{c.calls}</td><td className="num">{money(c.usd, 4)}</td></tr>))}
            <tr><td><strong>Total</strong></td><td className="num">{v.costByDay.reduce((a, c) => a + c.calls, 0)}</td><td className="num"><strong>{money(v.costTotal, 4)}</strong></td></tr></tbody></table></div>
        <p className="note">Estimated from Gemini token usage at list prices. Hosting and the scheduler run on free plans, so they add nothing.</p>
      </section>

      <section>
        <h2>System log</h2>
        <div className="scroll"><table><thead><tr><th>When</th><th>Kind</th><th>What happened</th></tr></thead>
          <tbody>{[...v.log].reverse().slice(0, 30).map((l, i) => (<tr key={i}><td>{istLabel(l.at)}</td><td>{l.kind}</td><td>{l.message}</td></tr>))}</tbody></table></div>
      </section>
      <Disclaimer />
    </>
  );
}
