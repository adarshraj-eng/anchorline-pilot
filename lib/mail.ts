// The system's own mailbox (Gmail over SMTP and IMAP with an app password).
// Sends the evening report and replies; reads change instructions from the client.

import { ImapFlow } from "imapflow";
import { simpleParser } from "mailparser";
import nodemailer from "nodemailer";

export type Inbound = { uid: number; messageId: string; from: string; subject: string; text: string; date: string };

function creds() {
  const user = process.env.MAIL_ADDRESS;
  const pass = (process.env.MAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  if (!user || !pass) throw new Error("mailbox is not configured");
  return { user, pass };
}

export function mailConfigured(): boolean {
  return !!process.env.MAIL_ADDRESS && !!process.env.MAIL_APP_PASSWORD;
}

export async function sendMail(m: { to: string; subject: string; text: string; html?: string; inReplyTo?: string }): Promise<string> {
  const c = creds();
  const t = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: c });
  const info = await t.sendMail({
    from: `Anchorline Pilot <${c.user}>`,
    to: m.to,
    subject: m.subject,
    text: m.text,
    html: m.html,
    ...(m.inReplyTo ? { inReplyTo: m.inReplyTo, references: m.inReplyTo } : {}),
  });
  return info.messageId;
}

const allowed = () =>
  (process.env.ALLOWED_SENDERS || "squad_1@pg27.mesaschool.co")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

/** Unread mail. Each message is marked read once fetched, so it is only ever seen once. */
export async function readInbox(): Promise<{ accepted: Inbound[]; ignored: { from: string; subject: string }[] }> {
  const c = creds();
  const client = new ImapFlow({ host: "imap.gmail.com", port: 993, secure: true, auth: c, logger: false });
  const accepted: Inbound[] = [];
  const ignored: { from: string; subject: string }[] = [];
  await client.connect();
  try {
    const lockBox = await client.getMailboxLock("INBOX");
    try {
      const uids = (await client.search({ seen: false }, { uid: true })) || [];
      for (const uid of uids.slice(0, 20)) {
        const msg = await client.fetchOne(String(uid), { source: true }, { uid: true });
        if (!msg || !msg.source) continue;
        const p = await simpleParser(msg.source);
        const from = (p.from?.value?.[0]?.address || "").toLowerCase();
        const item = {
          uid,
          messageId: p.messageId || `uid-${uid}`,
          from,
          subject: p.subject || "(no subject)",
          text: (p.text || "").replace(/\r/g, "").split(/\nOn .+ wrote:\n/)[0].trim().slice(0, 4000),
          date: (p.date || new Date()).toISOString(),
        };
        if (allowed().includes(from)) accepted.push(item);
        else ignored.push({ from, subject: item.subject });
        await client.messageFlagsAdd(String(uid), ["\\Seen"], { uid: true });
      }
    } finally {
      lockBox.release();
    }
  } finally {
    await client.logout().catch(() => undefined);
  }
  return { accepted, ignored };
}
