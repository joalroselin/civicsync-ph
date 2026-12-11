import type { Metadata } from "next";
import Link from "next/link";
import { indexedBill, indexDate } from "@/lib/billIndex";
import { TransportLesson } from "./TransportLesson";

export const metadata: Metadata = {
  title: "Walk through a real transport bill",
  description: "Practise reading HB 11345, a commuter-rights proposal. Check its filed text, compare dates, and use an official provision to check a claim.",
};

export default function TransportLessonPage() {
  const bill = indexedBill("HB11345");
  return (
    <main className="civic-primer-page mx-auto flex min-h-svh max-w-5xl flex-col px-5 py-5 sm:px-8 md:py-8" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-lg font-semibold text-navy-ink">Walk through a real bill</h1>
        <Link href="/start-here" aria-label="Return to Civics 101 basics" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-navy-ink">Back to basics <span aria-hidden="true">×</span></Link>
      </header>
      <TransportLesson record={{ status: bill?.s || null, asOf: bill ? indexDate() || null : null }} />
      <noscript><p className="mt-5 text-sm text-gray-700">This walkthrough uses JavaScript. You can also <Link href="/bills/HB11345" className="text-navy-ink underline">read HB 11345’s record</Link>.</p></noscript>
    </main>
  );
}
