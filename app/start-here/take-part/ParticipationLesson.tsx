"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CivicPrimer, type PrimerCourse } from "../CivicPrimer";
import { lessonAction, lessonInput, lessonLink } from "../LessonElements";
import { SOURCES } from "../curriculum";

const DRAFT_KEY = "civicsync:civics-draft";
const COURSE: PrimerCourse = {
  id: "take-part",
  label: "Have your say",
  description: "Let’s turn a concern into a question someone can respond to.",
  chapters: [
    { title: "Choose one thing", description: "Give your message a clear purpose.", lessons: [{ index: 0, label: "A place to begin" }, { index: 1, label: "A question someone can answer" }] },
    { title: "Explain your concern", description: "Connect your experience to the record.", lessons: [{ index: 2, label: "Your context" }, { index: 3, label: "The proposal you mean" }] },
    { title: "Prepare your message", description: "Check the recipient and make a clear request.", lessons: [{ index: 4, label: "Find the official contact" }, { index: 5, label: "Your question or request" }] },
    { title: "Review and follow up", description: "Keep a copy and follow what happens.", lessons: [{ index: 6, label: "Read your draft" }, { index: 7, label: "Keep a record" }] },
  ],
  slides: [
    {
      id: "participation-start", topic: "Taking part", title: "You can start with a question.",
      body: "You don’t have to agree with a proposal to ask about it. Let’s prepare a short message about the commuter bill, using a concern or question of your own.",
      source: "Article III, Section 4 · Expression and petition", sourceUrl: SOURCES.constitution,
    },
    {
      id: "participation-focus", topic: "Choosing a useful starting point", title: "Which question gives someone a clearer place to start?",
      body: "Imagine you want to understand how the proposal would help after a breakdown.",
      quiz: { options: ["Can you fix all of public transport?", "How would a commuter make a complaint under this proposal?"], correct: 1, explanation: "A specific question gives the office something it can address. You can ask about the proposal, point out a concern, or suggest a change without trying to cover everything in one message." },
    },
    { id: "participation-context", topic: "Explaining why it matters", title: "What would you like them to understand?", body: "You can describe an experience or explain what you want to know. A few sentences are enough, and you can leave this blank if you prefer." },
    { id: "participation-source", topic: "Making your message easy to follow", title: "Show which proposal you mean.", body: "Use the bill number, Congress, and version. For this exercise, we’re referring to HB 11345 in the 20th Congress, using the text as filed." },
    {
      id: "participation-contact", topic: "Checking the recipient", title: "Where would you check a committee’s contact details?",
      body: "For comments on a bill, check which committee is handling it or look up your representative’s official office.",
      quiz: { options: ["The House’s official committee listing", "A forwarded message with an old email address"], correct: 0, explanation: "Start with the official listing and confirm the current contact and submission arrangements. A hearing or consultation may have its own instructions; check those before sending anything." },
      source: "House Committee on Transportation", sourceUrl: SOURCES.transportCommittee,
    },
    { id: "participation-request", topic: "Giving the message a purpose", title: "What would you like to ask?", body: "Write one question or request in your own words. You can ask for an explanation, raise a concern, or suggest a change." },
    { id: "participation-draft", topic: "Reading before sending", title: "Does this say what you mean?", body: "Read the draft and edit your context or question using Back. Check the current recipient and any submission instructions before you decide to send it." },
    { id: "participation-follow", topic: "Keeping track", title: "Keep a note of what happens next.", body: "If you send a message, save a copy, the date, and any reference number or reply. You can also follow the bill while you wait. A message is one step in a longer conversation." },
  ],
};

export function ParticipationLesson() {
  const [context, setContext] = useState("");
  const [question, setQuestion] = useState("");
  const [checkedSource, setCheckedSource] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed" | "cleared" | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (saved && typeof saved === "object") {
        if (typeof saved.context === "string") setContext(saved.context.slice(0, 600));
        if (typeof saved.question === "string") setQuestion(saved.question.slice(0, 400));
        setCheckedSource(saved.checkedSource === true);
      }
    } catch { /* An unavailable or damaged saved draft must not block the lesson. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ context, question, checkedSource })); }
    catch { setStorageAvailable(false); }
  }, [context, question, checkedSource, ready]);

  const draft = [
    "Subject: A question about HB 11345 (20th Congress)",
    "Hello,",
    "I’m writing about HB 11345, the Bill of Rights of Commuters, using the text as filed.",
    context.trim(),
    question.trim() || "[Add your question or request in the previous step.]",
    `The document I’m referring to: ${SOURCES.commuterBill}`,
    "Thank you.",
  ].filter(Boolean).join("\n\n");

  const clearDraft = () => { setContext(""); setQuestion(""); setCheckedSource(false); setCopyStatus("cleared"); };
  const copyDraft = async () => {
    try { await navigator.clipboard.writeText(draft); setCopyStatus("copied"); }
    catch { setCopyStatus("failed"); }
  };

  return <CivicPrimer course={COURSE} onRestart={clearDraft} finishAction={<Link href="/start-here/who-to-ask" className={lessonAction}>Find the right office <span aria-hidden="true">→</span></Link>} renderExtra={(id) => {
    if (id === "participation-context") return <div className="mt-5"><label htmlFor="civic-context" className="text-sm font-semibold text-navy-ink">Your context <span className="font-normal text-gray-500">(optional)</span></label><textarea id="civic-context" rows={4} maxLength={600} value={context} onChange={event => { setContext(event.target.value); setCopyStatus(null); }} placeholder="What happened, or what would you like to understand?" aria-describedby="context-note" className={lessonInput} /><p id="context-note" className="mt-2 text-xs leading-relaxed text-gray-500">Leave out details you wouldn’t want to share. {storageAvailable ? "Your draft stays in this browser tab as you move between lessons; copy it before closing the tab." : "Saving between lessons isn’t available in this browser. Copy your draft before leaving this page."}</p></div>;
    if (id === "participation-source") return <div className="mt-5 rounded-2xl bg-gray-50 p-5"><p className="text-sm font-semibold text-navy-ink">HB 11345 · Bill of Rights of Commuters</p><a href={SOURCES.commuterBill} target="_blank" rel="noreferrer" className={`mt-3 inline-block py-2 text-sm ${lessonLink}`}>Open the filed text ↗</a><label className="mt-3 flex min-h-12 cursor-pointer items-start gap-3 text-sm leading-relaxed text-gray-700"><input type="checkbox" checked={checkedSource} onChange={event => setCheckedSource(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-navy" />I checked the document I’m referring to.</label><p className="mt-2 text-xs leading-relaxed text-gray-500">Reading a proposal doesn’t establish that it is already law. Check the bill’s current status as well.</p></div>;
    if (id === "participation-request") return <div className="mt-5"><label htmlFor="civic-question" className="text-sm font-semibold text-navy-ink">Your question or request</label><textarea id="civic-question" rows={4} maxLength={400} value={question} onChange={event => { setQuestion(event.target.value); setCopyStatus(null); }} placeholder="For example: Could you explain how complaints would be handled under this proposal?" aria-describedby="question-note" className={lessonInput} /><p id="question-note" className="mt-2 text-xs leading-relaxed text-gray-500">This is your message. Choose the question or position you want to express.</p></div>;
    if (id === "participation-draft") return <div className="mt-5"><label htmlFor="civic-draft" className="text-sm font-semibold text-navy-ink">Your draft</label><textarea id="civic-draft" readOnly rows={8} value={draft} className={`${lessonInput} text-sm`} aria-describedby="draft-note" /><p id="draft-note" className="mt-2 text-xs leading-relaxed text-gray-500">{question.trim() ? "You choose whether to send this. Copying saves the text to your clipboard." : "Use Back to add your question before copying."} {!checkedSource && " Recheck the source before sending."}</p><div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" onClick={copyDraft} disabled={!question.trim()} className="min-h-11 rounded-xl border border-navy-ink px-4 py-2 text-sm font-semibold text-navy-ink hover:bg-navy-ink/5 disabled:cursor-not-allowed disabled:opacity-50">Copy my draft</button><button type="button" onClick={clearDraft} className="min-h-11 rounded-lg px-3 py-2 text-sm text-gray-600 underline underline-offset-4">Clear draft</button></div><p role="status" aria-live="polite" className="mt-3 text-sm leading-relaxed text-gray-700">{copyStatus === "copied" ? "Copied. Read it once more and check the recipient before sending." : copyStatus === "failed" ? "Couldn’t copy automatically. Select the text in the draft box and copy it yourself." : copyStatus === "cleared" ? "Draft cleared." : ""}</p></div>;
    if (id === "participation-follow") return <div className="mt-6 space-y-3"><Link href="/bills/HB11345" target="_blank" rel="noreferrer" className={`block min-h-11 py-2 text-sm ${lessonLink}`}>Open the bill and add it to your Watchlist ↗</Link><a href={SOURCES.transportCommittee} target="_blank" rel="noreferrer" className={`block min-h-11 py-2 text-sm ${lessonLink}`}>Check the House committee listing ↗</a><p className="text-xs leading-relaxed text-gray-500">Your draft is available when you return to this lesson in the same tab. You can clear it from the review step.</p></div>;
    return null;
  }} />;
}
