# Anchorline pilot

A self-running paper-trading system for the AI end-term build. It reads public news and SEC 8-K filings,
buys a US stock only for one specific news event, sells within three trading days, learns which news
sources to trust, follows emailed changes from the client, and emails an evening report. Practice money only.

## How it runs
- `/api/tick` does one pass: read emails, settle closed trades, sell what is due, find new trades, send the report.
- A GitHub Action (`.github/workflows/loop.yml`) calls it every 2 minutes and hands over to a successor every 5 hours; an hourly
  restart and two daily Vercel crons (`vercel.json`) are backups. A lock makes overlapping calls harmless.
- Decisions: Gemini proposes trades. `lib/risk.ts` decides what is allowed (10% cap, cash reserve, 3-session hold,
  stop-loss and take-profit placed with every order). A bad model answer cannot break a rule.
- Learning: after each close the trigger source is scored (`lib/sources.ts`); trust changes position size.
- Email: Gmail SMTP/IMAP. Only mail from `ALLOWED_SENDERS` is acted on.
- Dashboards: `/karthik` (everything), `/anand` (summary), `/families` and `/family/[id]` (14 illustrative families).

## Notes on the pilot run
- **Day one (14 Dec):** the system went live late, at about 10:50 pm IST, after the US open. That day's report therefore
  arrived after the open, and two reports went out within a minute while the first deployment was being settled
  (10:51 pm and 10:52 pm IST). From 15 Dec the report goes out from 6:30 pm IST, before the open, once a day.
- **Caps changed during the pilot:** on 15 Dec the open-position cap went from 12 to 15 and the daily new-trade cap
  from 8 to 10 so that the 20 completed trades were reachable. The 10% single-stock cap and the cash rule did not change.
- **Source trust** is learned per publisher (the link's domain) from 15 Dec; the first seven trades were credited to the
  feed name `fiscal.ai`.
- **Catch-up rule:** from 17 Dec, if closed plus open trades would end below 20, the confidence bar drops from 0.55 to
  0.45 and five more entries a day are allowed (never when the client has set those limits by email).

## Setup
Copy `.env.example`, fill in the keys (Alpaca PAPER keys only), then `npm install`, `npm test`, `npm run build`.
`DRY_RUN=1` logs decisions without placing orders or sending email.

## Layout
`lib/engine.ts` the tick, `lib/risk.ts` the rules, `lib/decide.ts` the model step, `lib/news.ts` sources,
`lib/mail.ts` + `lib/instructions.ts` email in and out, `lib/report.ts` the evening email, `lib/view.ts` + `app/` dashboards.

This is a learning exercise. Nothing here is investment advice.
