import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anchorline Capital: news-driven pilot",
  description: "A live, self-running paper-trading pilot that reads public news and filings. Practice money only.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand">Anchorline pilot</Link>
            <nav>
              <Link href="/karthik">Karthik: every trade</Link>
              <Link href="/anand">Mr Anand: summary</Link>
              <Link href="/families">Families</Link>
              <Link href="/api/state">Data (JSON)</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
