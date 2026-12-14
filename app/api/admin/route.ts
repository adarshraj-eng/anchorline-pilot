import { timingSafeEqual } from "node:crypto";
import { totalCost } from "@/lib/engine";
import { setJson } from "@/lib/store";
import { istDate } from "@/lib/time";

export const dynamic = "force-dynamic";

function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Operator-only. mark-report-sent: record that today's evening report already went out, so it is not sent twice.
export async function POST(req: Request) {
  if (!authorised(req)) return Response.json({ error: "unauthorised" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { action?: string; at?: string };
  if (body.action === "mark-report-sent") {
    const at = body.at ?? new Date().toISOString();
    await setJson("last-report", { day: istDate(new Date(at)), at, costTotal: await totalCost() });
    return Response.json({ ok: true, day: istDate(new Date(at)) });
  }
  return Response.json({ error: "unknown action" }, { status: 400 });
}
