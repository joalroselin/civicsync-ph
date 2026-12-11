"use client";

import Link from "next/link";
import { useState } from "react";
import { CivicPrimer, type PrimerCourse } from "../CivicPrimer";
import { SavedBillStatus, lessonAction } from "../LessonElements";
import { SOURCES, type BillLessonRecord } from "../curriculum";

const COURSE: PrimerCourse = {
  id: "claims",
  label: "Check a political claim",
  description: "Let’s slow down a post and see what the evidence can support.",
  chapters: [
    { title: "Read the claim", description: "Work out what you’re being asked to believe.", lessons: [{ index: 0, label: "A post in your feed" }, { index: 1, label: "Separate the claims" }] },
    { title: "Find the evidence", description: "Match the question to the right record.", lessons: [{ index: 2, label: "Which source would show it?" }, { index: 3, label: "Dates and versions" }] },
    { title: "Know what’s missing", description: "Keep your conclusion within the evidence.", lessons: [{ index: 4, label: "Authorship isn’t a vote" }, { index: 5, label: "When you can’t confirm it" }] },
    { title: "Try your own wording", description: "Say what you know and what still needs checking.", lessons: [{ index: 6, label: "Before you share" }] },
  ],
  slides: [
    { id: "claim-post", topic: "Before you share", title: "Would you pass this on?", body: "Imagine this appears in your feed. We’ll use the same transport bill to work out which parts need checking." },
    { id: "claim-parts", topic: "Separating the claims", title: "There’s more than one claim in that sentence.", body: "Tap each phrase. Notice how it sends you to a different part of the record." },
    {
      id: "claim-source", topic: "Choosing a source", title: "What would help confirm that it became law?",
      body: "A filed bill tells you what someone proposed. What else would you look for?",
      quiz: { options: ["The enacted law and its legislative record", "The filed bill’s title page alone"], correct: 0, explanation: "Look for the enacted text and the record of its passage. A proposal’s title page doesn’t show that the lawmaking process was completed. You would also need to check when a law takes effect." },
      source: "Article VI, Sections 26–27", sourceUrl: SOURCES.constitution,
    },
    { id: "claim-date", topic: "Reading dates and versions", title: "When was this true?", body: "A fresh post can contain an old screenshot. Check the record’s date and the document version before treating it as a current update.", source: "Compare with the House’s record", sourceUrl: SOURCES.transportCommittee },
    {
      id: "claim-credit", topic: "Checking claims about a lawmaker", title: "Does a name on the bill tell you their vote?",
      body: "Someone shares an author list as proof of how a lawmaker voted. What would you check?",
      quiz: { options: ["The author list is enough", "A recorded vote for that bill and stage"], correct: 1, explanation: "An author list shows involvement in a proposal. A claim about a vote needs a voting record for the relevant stage. If you can’t find one, say that you haven’t confirmed the vote." },
      source: "Article VI, Section 16(4) · Journals and records", sourceUrl: SOURCES.constitution,
    },
    {
      id: "claim-unknown", topic: "Knowing when to pause", title: "What if the record won’t load?",
      body: "You have the post, but you can’t open the evidence it points to. What can you reasonably say?",
      quiz: { options: ["The claim must be false", "I can’t confirm it from what I have"], correct: 1, explanation: "A missing or unavailable record leaves a gap. Try the original source or another reliable record, and leave the claim unconfirmed until you have enough evidence." },
    },
    {
      id: "claim-share", topic: "Putting it into your own words", title: "How would you share what you know?",
      body: "You’ve checked Section 20 in the filed text. Which wording makes clear what you know and what you still need to check?",
      quiz: { options: ["The filed proposal ties the refund to distance travelled. I still need to check its current status.", "Everyone is already guaranteed a full refund after every breakdown."], correct: 0, explanation: "The first keeps the filed proposal separate from its current status. When sharing, include the source and the date you checked, so someone else can follow your steps." },
    },
  ],
};

export function ClaimsLesson({ record }: { record: BillLessonRecord }) {
  const [parts, setParts] = useState<Set<number>>(() => new Set());
  return (
    <CivicPrimer course={COURSE} onRestart={() => setParts(new Set())} finishAction={<Link href="/start-here/take-part" className={lessonAction}>Have your say <span aria-hidden="true">→</span></Link>} renderExtra={(id) => {
      if (id === "claim-post") return <figure className="primer-scene mt-6 rounded-2xl bg-gray-50 p-5"><figcaption className="mb-3 text-xs text-gray-500">A made-up post for this exercise</figcaption><blockquote className="border-l-4 border-flag-yellow pl-4 text-lg leading-relaxed text-navy-ink">“HB 11345 is already a law. Everyone gets their full fare back after a breakdown.”</blockquote></figure>;
      if (id === "claim-parts") return <div className="mt-6 space-y-3">{[
        { label: "Already a law", detail: "Check whether it was enacted, and when it takes effect." },
        { label: "Full fare back", detail: "Check the exact wording, including conditions and alternatives." },
      ].map((part, i) => <div key={part.label}><button type="button" aria-expanded={parts.has(i)} aria-controls={`claim-part-${i}`} onClick={() => setParts(previous => { const next = new Set(previous); if (next.has(i)) next.delete(i); else next.add(i); return next; })} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-navy-ink">{part.label}<span aria-hidden="true">{parts.has(i) ? "−" : "+"}</span></button><p id={`claim-part-${i}`} hidden={!parts.has(i)} className="px-4 pb-1 pt-3 text-sm leading-relaxed text-gray-700">{part.detail}</p></div>)}</div>;
      if (id === "claim-date") return <SavedBillStatus record={record} />;
      if (id === "claim-share") return <a href={`${SOURCES.commuterBill}#page=12`} target="_blank" rel="noreferrer" className="mt-4 inline-block py-2 text-sm font-semibold text-navy-ink underline underline-offset-4">Recheck Section 20 · PDF page 12 ↗</a>;
      return null;
    }} />
  );
}
