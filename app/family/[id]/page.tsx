import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer, EquityChart, Stat, TradeTable, tone } from "@/components/ui";
import { PILOT } from "@/lib/config";
import { family, loadView, money, pctText, signed } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function FamilyPage(props: PageProps<"/family/[id]">) {
  const { id } = await props.params;
  const f = family(id);
  if (!f) notFound();
  const v = await loadView();
  const share = f.sharePct / 100;
  const put = PILOT.startingCash * share;
  const now = v.snapshot.equity * share;
  const scaled = v.history.map((h) => ({ ...h, equity: h.equity * share }));
  const closed = v.trades.filter((t) => t.status === "closed");
  const realised = closed.reduce((s, t) => s + (t.pnl ?? 0), 0) * share;
  return (
    <>
      <div className="hero">
        <p><Link href="/families">All families</Link></p>
        <h1>{f.name}</h1>
        <p>Your family owns {f.sharePct.toFixed(1)}% of the pilot portfolio. Everything below is your share.</p>
      </div>
      <section className="grid g4">
        <Stat label="Your value now" value={money(now)} sub={`put in ${money(put, 0)}`} />
        <Stat label="Gain or loss" value={signed(now - put)} sub={pctText(((now - put) / put) * 100)} tone={tone(now - put)} />
        <Stat label="Gain from finished trades" value={signed(realised)} sub={`${closed.length} trade(s) closed`} tone={tone(realised)} />
        <Stat label="Held right now" value={String(v.snapshot.positions.length)} sub="stocks" />
      </section>
      <section><h2>Your value over time</h2><EquityChart history={scaled} start={put} /></section>
      <section><h2>Trades made with your money</h2><TradeTable trades={v.trades} share={share} /><p className="note">Share counts are your family&apos;s fraction of each trade.</p></section>
      <Disclaimer />
    </>
  );
}
