"use client";

import Link from "next/link";
import { useState } from "react";
import { CivicPrimer, type PrimerCourse } from "../CivicPrimer";
import { ISSUES, IssuePicker, lessonAction, lessonLink } from "../LessonElements";
import { SOURCES } from "../curriculum";

const COURSE: PrimerCourse = {
  id: "who-to-ask",
  label: "Find the right office",
  description: "Let’s work out who can act on the change you’re asking for.",
  chapters: [
    { title: "Name the kind of change", description: "A law, a service, or a place can involve different offices.", lessons: [{ index: 0, label: "One commute, different responsibilities" }, { index: 1, label: "A national law" }, { index: 2, label: "A public bus service" }] },
    { title: "Check who is responsible", description: "Location alone doesn’t tell you who maintains a road.", lessons: [{ index: 3, label: "National and local roads" }, { index: 4, label: "A city-maintained road" }] },
    { title: "Choose a starting point", description: "Match the request to the office’s role.", lessons: [{ index: 5, label: "Comments on a proposal" }, { index: 6, label: "When responsibility is unclear" }] },
    { title: "Keep following an issue", description: "Take these questions into the site.", lessons: [{ index: 7, label: "Choose what matters to you" }] },
  ],
  slides: [
    { id: "office-start", topic: "Finding who can act", title: "Who can do something about it?", body: "Your commute might involve a national rule, a bus service, and a damaged pavement. They’re connected in your day, but the same office may not handle all three." },
    {
      id: "office-law", topic: "Changing a national law", title: "Who makes national laws?", body: "You want to change what the national law says about commuter rights. Where does the lawmaking work happen?",
      quiz: { options: ["Congress: the Senate and the House", "The local engineering office"], correct: 0, explanation: "Congress makes national legislation. The President also has a role in the process. A local engineering office deals with local public works rather than rewriting national law." },
      source: "Article VI, Sections 1 and 27", sourceUrl: SOURCES.constitution,
    },
    {
      id: "office-service", topic: "Reporting a service concern", title: "What about a complaint involving a public utility bus?", body: "This is a concern about the service you received. Which official channel would be a sensible starting point?",
      quiz: { options: ["A Senate bill’s author list", "LTFRB’s current complaint channels"], correct: 1, explanation: "The Land Transportation Franchising and Regulatory Board handles concerns involving public utility vehicle services. Check its official channels for the procedure and relevant office. Other kinds of transport can have different operators and regulators." },
      source: "Government guidance on LTFRB commuter complaints", sourceUrl: SOURCES.ltfrbGuidance,
    },
    { id: "office-road", topic: "Checking responsibility for a road", title: "A road near you may still be a national road.", body: "DPWH manages national roads, while the relevant local governments manage local roads. Before asking for repairs, check who maintains that particular stretch.", source: "DPWH Road Atlas · National and local road management", sourceUrl: SOURCES.roadAtlas },
    {
      id: "office-local", topic: "Trying a local example", title: "The city maintains this road. Where would you start?", body: "In this example, you’ve confirmed it is a city-maintained road and want to ask about a damaged section.",
      quiz: { options: ["The city engineering office", "A congressional committee reviewing a bill"], correct: 0, explanation: "The city engineering office is a useful starting point for the city’s road maintenance work. Use the city’s official directory or Citizen’s Charter to confirm how to report the concern." },
      source: "Local Government Code · Section 477(b)(3)", sourceUrl: SOURCES.localCode,
    },
    {
      id: "office-proposal", topic: "Returning to the commuter bill", title: "Who would you approach about the proposed wording?", body: "You want to ask a question or suggest a change to HB 11345. Where would you begin?",
      quiz: { options: ["Ask a bus operator to amend the bill", "Check the House committee handling it, or your representative’s office"], correct: 1, explanation: "An office involved in the legislative work can receive questions or comments about a proposal. Check the bill’s current referral and the official contact arrangements. Sending a suggestion doesn’t guarantee that it will be adopted." },
      source: "House Committee on Transportation · Listing and jurisdiction", sourceUrl: SOURCES.transportCommittee,
    },
    { id: "office-unsure", topic: "When the responsibility isn’t clear", title: "It’s okay to ask who handles it.", body: "Give the exact location or service and describe what you’re asking about. Ask which office is responsible and where to find its current reporting procedure." },
    { id: "office-finish", topic: "Taking it into your own day", title: "What would you like to follow from here?", body: "Choose an issue you care about. As you explore, keep asking what is being proposed, what the evidence shows, and who has the power to act." },
  ],
};

export function OfficeLesson() {
  const [issue, setIssue] = useState(3);
  return <CivicPrimer course={COURSE} onRestart={() => setIssue(3)} finishAction={<Link href={`/receipts?q=${encodeURIComponent(ISSUES[issue].query)}`} className={lessonAction}>Show me the bills <span aria-hidden="true">→</span></Link>} renderExtra={(id) => {
    if (id === "office-start") return <div className="primer-scene mt-6 grid gap-3 rounded-2xl bg-gray-50 p-5 text-sm text-navy-ink">{["Changing a national rule", "Reporting a bus service concern", "Asking about a damaged road"].map((item, i) => <p key={item} className="flex items-center gap-3"><span aria-hidden="true" className="text-xs text-gray-500">{i + 1}</span>{item}</p>)}</div>;
    if (id === "office-road") return <div className="primer-scene mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-gray-50 p-5 text-sm leading-relaxed"><div><p className="font-semibold text-navy-ink">National road</p><p className="mt-1 text-gray-700">Department of Public Works and Highways</p></div><div><p className="font-semibold text-navy-ink">Local road</p><p className="mt-1 text-gray-700">The local government responsible for it</p></div></div>;
    if (id === "office-service") return <a href={SOURCES.ltfrb} target="_blank" rel="noreferrer" className={`mt-4 inline-block py-2 text-sm ${lessonLink}`}>Open LTFRB’s official site ↗</a>;
    if (id === "office-unsure") return <figure className="primer-scene mt-6 rounded-2xl bg-gray-50 p-5"><figcaption className="mb-3 text-xs text-gray-500">A question you can adapt</figcaption><blockquote className="border-l-4 border-flag-yellow pl-4 text-base leading-relaxed text-navy-ink">“Does your office handle this concern? If another office is responsible, could you point me to its official contact or procedure?”</blockquote></figure>;
    if (id === "office-finish") return <div className="mt-6"><IssuePicker selected={issue} onChange={setIssue} /><p className="mt-4 text-sm leading-relaxed text-gray-600">Save bills to your Watchlist to return to their records later.</p><Link href="/start-here/take-part#participation-draft" className={`mt-3 inline-block py-2 text-sm ${lessonLink}`}>Return to your message draft</Link></div>;
    return null;
  }} />;
}
