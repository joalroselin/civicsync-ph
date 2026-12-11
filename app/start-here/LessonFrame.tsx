import Link from "next/link";
import type { ReactNode } from "react";

export function LessonFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="civic-primer-page mx-auto flex min-h-svh max-w-5xl flex-col px-5 py-5 sm:px-8 md:py-8" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}>
      <header className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-display text-lg font-semibold text-navy-ink">{title}</h1>
        <Link href="/start-here" aria-label="Return to Civics 101 basics" className="flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-navy-ink">Back to basics <span aria-hidden="true">×</span></Link>
      </header>
      {children}
      <noscript><p className="mt-5 text-sm text-gray-700">This walkthrough uses JavaScript. You can also <Link href="/how-bills-become-law" className="text-navy-ink underline">read how bills become law</Link>.</p></noscript>
    </main>
  );
}
