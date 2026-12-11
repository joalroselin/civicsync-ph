import type { Metadata } from "next";
import Link from "next/link";
import { CivicPrimer } from "./CivicPrimer";

export const metadata: Metadata = {
  title: "Start here: Philippine politics, explained simply",
  description: "Take a short, interactive walk through Philippine government, one idea at a time. Learn to read a political headline, then find an issue to follow.",
};

export default function StartHerePage() {
  return (
    <main className="civic-primer-page mx-auto flex min-h-svh max-w-5xl flex-col px-5 py-5 sm:px-8 md:py-8" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-lg font-semibold text-navy-ink">Start here</h1>
        <Link href="/" aria-label="Close guide and return home" className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-navy-ink">
          Back to the site
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </Link>
      </header>
      <CivicPrimer />
      <noscript>
        <p className="mt-5 text-sm text-gray-700">This walkthrough uses JavaScript. You can also <Link href="/how-bills-become-law" className="text-navy-ink underline">read how bills become law</Link>.</p>
      </noscript>
    </main>
  );
}
