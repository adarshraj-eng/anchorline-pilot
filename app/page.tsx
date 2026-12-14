import Link from "next/link";
import { Disclaimer, Stat, tone } from "@/components/ui";
import { PILOT } from "@/lib/config";
import { istLabel } from "@/lib/time";
import { loadView, money, pctText, signed, stats } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Home() {
  const v = await loadView();
  const s = stats(v);
  return (
    <>
      <div className="hero">
        <h1>Anchorline Capital: the news-driven pilot</h1>
        <p>
          A self-running system that reads public news and SEC filings, buys a US stock only for one specific news event, and sells within three trading days.
          It trades a $100,000 practice account, 14 to 18 December 2026, with nobody at the keyboard.
        </p>
      </div>
      <section className="grid g4">
        <Stat label="Portfolio value" value={money(v.snapshot.equity)} sub={v.live ? "live from Alpaca" : "last saved reading"} />
        <Stat label="Since the pilot began" value={signed(s.totalPl)} sub={pctText(s.totalPlPct)} tone={tone(s.totalPl)} />
        <Stat label="Completed trades" value={`${s.closedCount} / ${PILOT.minCompletedTrades}`} sub={`${s.openCount} open now`} />
        <Stat label="Cost to run so far" value={money(v.costTotal, 4)} sub="AI usage, estimated" />
      </section>
      <section className="grid g3 tiles">
        <Link href="/karthik" className="card"><h3>Karthik: the full picture</h3><p className="muted">Every trade with its reason and news link, what the system has learned, the instructions it followed, and what it costs each day.</p></Link>
        <Link href="/anand" className="card"><h3>Mr Anand: the summary</h3><p className="muted">How the portfolio is doing overall, in plain words, with the safety rules checked.</p></Link>
        <Link href="/families" className="card"><h3>The 14 client families</h3><p className="muted">Each family sees its own share of the portfolio, its gain and the trades behind it.</p></Link>
      </section>
      <section>
        <h2>The rules it plays by</h2>
        <div className="card">
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Every position is opened for one specific news event, and the reason and link are saved with the trade.</li>
            <li>Every position is sold within three trading days. A stop-loss and a take-profit sit on each one from the moment it opens.</li>
            <li>No single stock may be more than 10% of the portfolio, and a cash reserve is always kept.</li>
            <li>After each trade closes, the system scores the news source that triggered it and trusts good sources more.</li>
            <li>It follows emailed changes from Karthik from then on, and emails an evening report even when nothing happened.</li>
          </ul>
        </div>
        <p className="note">
          Last check by the system: {v.lastTick ? istLabel(v.lastTick.at) : "not yet"}. The market is {v.lastTick?.marketOpen ? "open" : "closed or not yet checked"} (US hours are 8:00 pm to 2:30 am IST).
        </p>
      </section>
      <Disclaimer />
    </>
  );
}
