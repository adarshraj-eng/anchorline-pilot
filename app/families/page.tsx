import Link from "next/link";
import { Disclaimer, Stat, tone } from "@/components/ui";
import { FAMILIES, PILOT } from "@/lib/config";
import { loadView, money, pctText, signed } from "@/lib/view";

export const dynamic = "force-dynamic";

export default async function Families() {
  const v = await loadView();
  const total = v.snapshot.equity - PILOT.startingCash;
  return (
    <>
      <div className="hero">
        <h1>The 14 client families</h1>
        <p>Each family owns a share of the pilot portfolio. Open a family to see its own value, gain and the trades behind them. The shares shown here are illustrative.</p>
      </div>
      <section className="grid g4">
        <Stat label="Whole portfolio" value={money(v.snapshot.equity)} />
        <Stat label="Together" value={signed(total)} sub={pctText((total / PILOT.startingCash) * 100)} tone={tone(total)} />
        <Stat label="Families" value={String(FAMILIES.length)} />
      </section>
      <section>
        <div className="scroll"><table><thead><tr><th>Family</th><th className="num">Share</th><th className="num">Invested</th><th className="num">Value now</th><th className="num">Gain or loss</th></tr></thead>
          <tbody>{FAMILIES.map((f) => {
            const put = (PILOT.startingCash * f.sharePct) / 100;
            const now = (v.snapshot.equity * f.sharePct) / 100;
            return (<tr key={f.id}><td><Link href={`/family/${f.id}`}>{f.name}</Link></td><td className="num">{f.sharePct.toFixed(1)}%</td><td className="num">{money(put, 0)}</td><td className="num">{money(now, 0)}</td><td className={`num ${tone(now - put) ?? ""}`}>{signed(now - put)} ({pctText(((now - put) / put) * 100)})</td></tr>);
          })}</tbody></table></div>
      </section>
      <Disclaimer />
    </>
  );
}
