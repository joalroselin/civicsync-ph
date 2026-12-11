"use client";

import Link from "next/link";
import { useState } from "react";
import { CivicPrimer, type PrimerCourse } from "../CivicPrimer";
import { formatDate } from "@/lib/format";

const PDF = "https://docs.congress.hrep.online/legisdocs/basic_20/HB11345.pdf";
const HOUSE = "https://www.congress.gov.ph/index.php/committees/committee/view/E509";
const BILL = "/bills/HB11345";

export type TransportRecord = { status: string | null; asOf: string | null };

const COURSE: PrimerCourse = {
  label: "Walk through a real transport bill",
  description: "Let’s use a commuter-rights proposal to practise reading a real bill.",
  chapters: [
    { title: "Start with a trip", description: "Bring an everyday question with you.", lessons: [{ index: 0, label: "When the journey stops" }] },
    { title: "Read the proposal", description: "Find the bill and the words that matter.", lessons: [{ index: 1, label: "Which bill are we reading?" }, { index: 2, label: "The refund provision" }] },
    { title: "Look at the responsibilities", description: "Ask who would help make it work.", lessons: [{ index: 3, label: "Who would be involved?" }] },
    { title: "Check the record", description: "Read the status alongside its date.", lessons: [{ index: 4, label: "The status and its dates" }] },
    { title: "Try it yourself", description: "Use the record to check a claim.", lessons: [{ index: 5, label: "What can the text support?" }, { index: 6, label: "Check the status yourself" }, { index: 7, label: "Check the wording yourself" }] },
  ],
  slides: [
    {
      id: "transport-trip", topic: "A real transport bill",
      title: "What happens if your bus breaks down?",
      body: "You’ve paid your fare, but the trip stops before you get there. Let’s use a commuter-rights proposal to see how you can work out what a bill would change.",
    },
    {
      id: "transport-bill", topic: "Finding the right document",
      title: "Which bill are we reading?",
      body: "Keep the bill number, Congress, and version together. We’re reading the text as filed; a later version could have different wording.",
      source: "House listing · HB 11345, 20th Congress", sourceUrl: HOUSE,
    },
    {
      id: "transport-refund", topic: "Reading one provision",
      title: "What would happen after a breakdown?",
      body: "Section 20 proposes a refund, a substitute ride, or help finding one when a breakdown cuts a trip short. Look at the condition attached to the refund.",
      source: "Filed text · Section 20, PDF page 12", sourceUrl: `${PDF}#page=12`,
    },
    {
      id: "transport-responsibility", topic: "Looking beyond the promise",
      title: "Who would help put it into practice?",
      body: "Section 22 proposes complaint and assistance desks at transport terminals, open 24 hours a day. It also names the public bodies that would provide them.",
      source: "Filed text · Section 22, PDF page 13", sourceUrl: `${PDF}#page=13`,
    },
    {
      id: "transport-status", topic: "Checking where the bill stands",
      title: "Now, where does the bill stand?",
      body: "Check the status and its date. Our saved copy can be refreshed without a new action on the bill.",
      source: "Compare with the House’s legislative record", sourceUrl: HOUSE,
    },
    {
      id: "transport-claim", topic: "Keeping a claim close to the evidence",
      title: "Which sentence stays close to what we’ve read?",
      body: "Imagine you’re telling someone about this bill. Which wording would you use?",
      quiz: {
        options: ["The proposal includes a refund option after a breakdown", "This bill already guarantees everyone their full fare back"],
        correct: 0,
        explanation: "The first describes the proposal. The second assumes it is already law and promises a full refund every time. This provision alone supports neither claim.",
      },
      source: "Check the wording · Section 20, PDF page 12", sourceUrl: `${PDF}#page=12`,
    },
    {
      id: "transport-check-status", topic: "Your turn to check the record",
      title: "Go and check the bill’s status yourself.",
      body: "Open HB 11345 in another tab. Read its status and the date shown with it, then come back here. A status can change after this lesson’s saved copy was refreshed.",
    },
    {
      id: "transport-practice", topic: "Your turn to check the wording",
      title: "What does the refund amount depend on?",
      body: "Open Section 20 on PDF page 12 and check the condition attached to the refund.",
    },
  ],
};

const textLink = "font-semibold text-navy-ink underline underline-offset-4 hover:text-crimson-ink";

export function TransportLesson({ record }: { record: TransportRecord }) {
  const [checkedStatus, setCheckedStatus] = useState(false);
  const [refundAnswer, setRefundAnswer] = useState<number | null>(null);
  const complete = checkedStatus && refundAnswer === 0;
  const actionDates = record.status?.match(/\b\d{4}-\d{2}-\d{2}\b/g)?.sort() ?? [];
  const actionDate = actionDates.at(-1);

  const renderExtra = (id: string) => {
    if (id === "transport-trip") return (
      <figure className="primer-scene mt-7 rounded-2xl bg-gray-50 p-5">
        <svg viewBox="0 0 280 85" className="mx-auto h-24 w-full max-w-sm text-navy-ink" fill="none" aria-hidden="true">
          <path d="M27 55h91m44 0h91" stroke="currentColor" strokeWidth="2" strokeDasharray="5 6" />
          <circle cx="27" cy="55" r="5" fill="currentColor" /><circle cx="253" cy="55" r="5" stroke="currentColor" strokeWidth="2" />
          <rect x="112" y="18" width="56" height="43" rx="8" fill="rgb(var(--surface))" stroke="currentColor" strokeWidth="2" />
          <path d="M120 32h40M120 41h7m26 0h7m-40-16h40" stroke="currentColor" strokeWidth="2" />
          <circle cx="122" cy="63" r="5" fill="currentColor" /><circle cx="158" cy="63" r="5" fill="currentColor" />
          <path d="m137 44 7 10m0-10-7 10" stroke="#991B1B" strokeWidth="2.5" />
        </svg>
        <figcaption className="mt-2 text-center text-sm leading-relaxed text-gray-600">You’re partway there, with the rest of the journey still ahead.</figcaption>
      </figure>
    );
    if (id === "transport-bill") return (
      <div className="mt-6 rounded-2xl bg-gray-50 p-5">
        <p className="text-sm font-semibold text-crimson-ink">HB 11345 · 20th Congress</p>
        <p className="mt-2 font-display text-xl font-semibold text-navy-ink">Bill of Rights of Commuters</p>
        <dl className="mt-4 space-y-2 text-sm leading-relaxed text-gray-700">
          <div><dt className="inline text-gray-500">Filed </dt><dd className="inline"><time dateTime="2026-09-15">September 15, 2026</time></dd></div>
          <div><dt className="inline text-gray-500">Introduced by </dt><dd className="inline">Rep. Patrick Michael D. Vargas</dd></div>
          <div><dt className="inline text-gray-500">Version </dt><dd className="inline">Text as filed · proposal</dd></div>
        </dl>
        <a href={PDF} target="_blank" rel="noreferrer" className={`mt-4 inline-block py-1 text-sm ${textLink}`}>Open the filed document ↗</a>
      </div>
    );
    if (id === "transport-refund") return (
      <figure className="primer-scene mt-6 rounded-2xl bg-gray-50 p-5">
        <figcaption className="mb-3 text-xs text-gray-500">Section 20 · PDF page 12</figcaption>
        <blockquote className="border-l-4 border-flag-yellow pl-4 text-lg leading-relaxed text-navy-ink">“the commuter shall be entitled to a full or partial refund, depending on the distance travelled”</blockquote>
        <p className="mt-3 text-xs leading-relaxed text-gray-600">Read the whole provision for the alternatives as well.</p>
      </figure>
    );
    if (id === "transport-responsibility") return (
      <div className="primer-scene mt-6 rounded-2xl bg-gray-50 p-5">
        <p className="text-sm font-semibold text-navy-ink">Who the text names</p>
        <p className="mt-3 text-sm leading-relaxed text-gray-700">The text names the Department of Transportation, the transport franchising board, and local governments.</p>
      </div>
    );
    if (id === "transport-status") return (
      <div className="mt-6 rounded-2xl bg-gray-50 p-5">
        <p className="text-xs font-semibold text-gray-500">CivicSync’s saved record · HB 11345</p>
        {record.status ? <p className="mt-3 text-base leading-relaxed text-navy-ink">{record.status.split(/(\b\d{4}-\d{2}-\d{2}\b)/g).map((part, i) => /^\d{4}-\d{2}-\d{2}$/.test(part) ? <span key={i} className="whitespace-nowrap">{part}</span> : part)}</p> : <p className="mt-3 text-sm leading-relaxed text-gray-700">There isn’t a saved status to show right now. Use the bill page or the House listing to check.</p>}
        <dl className="mt-4 grid gap-3 border-t border-gray-200 pt-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-gray-500">Saved copy refreshed</dt><dd className="mt-1 text-gray-800">{record.asOf ? <time dateTime={record.asOf}>{formatDate(record.asOf)}</time> : "Date unavailable"}</dd></div>
          <div><dt className="text-xs text-gray-500">Latest date in this status</dt><dd className="mt-1 text-gray-800">{actionDate ? <time dateTime={actionDate}>{formatDate(actionDate)}</time> : "No action date supplied"}</dd></div>
        </dl>
        <Link href={BILL} target="_blank" rel="noreferrer" className={`mt-3 inline-block py-2 text-sm ${textLink}`}>Open the bill’s record ↗</Link>
      </div>
    );
    if (id === "transport-check-status") return (
      <div className="mt-5">
        <Link href={BILL} target="_blank" rel="noreferrer" className={`inline-block py-3 text-base ${textLink}`}>Open HB 11345’s record ↗</Link>
        <label className="mt-3 flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border border-gray-200 px-3 py-3 text-sm leading-relaxed text-gray-700">
          <input type="checkbox" checked={checkedStatus} onChange={(event) => setCheckedStatus(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />
          I checked the status and the date shown with it.
        </label>
        <div role="status" aria-live="polite" className="mt-4 text-sm leading-relaxed text-gray-700">{checkedStatus && <p>Now you have a record and a date to refer to. Next, let’s check one detail in the wording.</p>}</div>
      </div>
    );
    if (id !== "transport-practice") return null;
    return (
      <div className="mt-5">
        <a href={`${PDF}#page=12`} target="_blank" rel="noreferrer" className={`inline-block py-2 text-sm ${textLink}`}>Open the filed text at Section 20 ↗</a>
        <fieldset className="mt-3">
          <legend className="sr-only">What affects whether the proposed refund is full or partial?</legend>
          <div className="mt-3 space-y-2">
            {["How far the trip has already gone", "Nothing—it is always the full fare"].map((label, i) => (
              <button key={label} type="button" aria-pressed={refundAnswer === i} onClick={() => setRefundAnswer(i)} className={`min-h-12 w-full rounded-xl border px-3 py-3 text-left text-sm leading-snug ${refundAnswer === i ? "border-navy-ink bg-navy-ink/5 text-navy-ink" : "border-gray-200 text-gray-700 hover:border-navy-ink/50"}`}>{label}</button>
            ))}
          </div>
        </fieldset>
        <div role="status" aria-live="polite" aria-atomic="true" className="mt-3 text-sm leading-relaxed text-gray-700">
          {refundAnswer === 1 && <p>Take another look at Section 20 on PDF page 12. Look for the condition attached to the refund amount.</p>}
          {refundAnswer === 0 && !checkedStatus && <p>That matches the provision. Use Back to check the bill’s status and date as well.</p>}
          {complete && <p className="border-l-2 border-flag-yellow pl-3">You’ve practised checking a bill’s record and matching a claim to its wording. You can use the same steps with another bill.</p>}
        </div>
      </div>
    );
  };

  return <CivicPrimer course={COURSE} renderExtra={renderExtra} finishAction={<Link href="/receipts?q=transport" className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-crimson px-4 py-3 text-sm font-semibold text-white hover:bg-red-900">Explore transport bills <span aria-hidden="true">→</span></Link>} onRestart={() => { setCheckedStatus(false); setRefundAnswer(null); }} />;
}
