"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { CHAPTERS, CourseOutline, type Chapter } from "./CourseOutline";
import { SiteInfographic } from "./SiteInfographic";
import { CoursePath } from "./CoursePath";
import { COURSES, type CourseId } from "./curriculum";
import { ISSUES, IssuePicker } from "./LessonElements";

export type Slide = {
  id: string;
  topic: string;
  title: string;
  body?: string;
  scene?: "headline" | "congress" | "president" | "agencies" | "courts" | "record";
  quiz?: { options: string[]; correct: number; explanation: string };
  source?: string;
  sourceUrl?: string;
};

export type PrimerCourse = {
  id: CourseId;
  slides: Slide[];
  chapters: Chapter[];
  description: string;
  label: string;
};

const SLIDES: Slide[] = [
  {
    id: "welcome", topic: "Getting started",
    title: "Let’s make sense of the next political headline.",
    body: "You don’t need to know all the terms before you start. We’ll take one example and work through it together.",
    scene: "headline",
  },
  {
    id: "headline", topic: "Reading the news",
    title: "Does that mean your pay has gone up?",
    body: "You’ve just read that the House passed a wage increase bill. What would you take from that?",
    quiz: {
      options: ["The new wage is already in place", "There are still steps to check"], correct: 1,
      explanation: "There are still steps to check. A bill is a proposal, and approval in the House alone doesn’t make it a law or change anyone’s pay.",
    },
    source: "Article VI, Sections 26–27",
  },
  {
    id: "congress", topic: "Getting to know Congress",
    title: "So who’s actually making the law?",
    body: "That’s Congress: the Senate and the House of Representatives. Both have to agree on the same wording before a bill goes to the President.",
    scene: "congress", source: "Article VI, Sections 1 and 27",
  },
  {
    id: "president", topic: "Following the proposal",
    title: "What happens when it reaches the President?",
    body: "The President can sign it into law or veto it, which means rejecting it. If no action is taken within 30 days of receipt, it becomes law anyway. You still need to check when it takes effect.",
    scene: "president", source: "Article VI, Section 27",
  },
  {
    id: "agencies", topic: "Putting a law into practice",
    title: "And who makes it work in everyday life?",
    body: "The President and government agencies carry out laws. That’s why it helps to ask whether the law has changed and whether it’s being put into practice.",
    scene: "agencies", source: "Article VII, Sections 1 and 17",
  },
  {
    id: "courts", topic: "Understanding the limits of power",
    title: "What if a government action breaks the rules?",
    body: "That’s where the courts come in. They settle legal disputes and can review whether a law or government action follows the Constitution.",
    scene: "courts", source: "Article VIII, Section 1",
  },
  {
    id: "counts", topic: "Getting to know your lawmakers",
    title: "Would you judge a lawmaker by their bill count?",
    body: "Imagine one lawmaker filed 100 bills and another filed 20. How would you decide who did useful work?",
    quiz: {
      options: ["I’d choose the one with more bills", "I’d look at what the bills would do"], correct: 1,
      explanation: "The count tells you they filed proposals. Reading those proposals tells you much more about who benefits and what might change.",
    },
  },
  {
    id: "authors", topic: "Reading a lawmaker’s record",
    title: "If someone co-authored a bill, did they vote for it?",
    body: "You’ll see author lists on CivicSync. They tell you who put their name to a proposal, but can they tell you how a vote went?",
    quiz: {
      options: ["Yes, that tells me their vote", "I’d need to check the voting record"], correct: 1,
      explanation: "You’d need the voting record for that. Authorship and a vote are different parts of the story.",
    },
  },
  {
    id: "evidence", topic: "Trying it on CivicSync",
    title: "How do you check what’s really happened?",
    body: "Open a bill and read what it proposes. Then check its status and when that information was updated. For the details, follow the link to the official record.",
    scene: "record",
  },
  {
    id: "using-site", topic: "What you can do here",
    title: "Here’s how you can use the site.",
  },
  {
    id: "try-it", topic: "Your turn",
    title: "What would you like to follow first?",
    body: "Pick something that affects your day. We’ll take you to the bills about it, and you can save any you want to come back to.",
  },
];

export function CivicPrimer({ course, renderExtra, finishAction, onRestart }: { course?: PrimerCourse; renderExtra?: (id: string) => ReactNode; finishAction?: ReactNode; onRestart?: () => void }) {
  const slides = course?.slides ?? SLIDES;
  const chapters = course?.chapters ?? CHAPTERS;
  const courseId = course?.id ?? "basics";
  const courseIndex = COURSES.findIndex((item) => item.id === courseId);
  const nextCourse = COURSES[courseIndex + 1];
  const related = nextCourse
    ? { href: nextCourse.href, label: course ? `Next lesson: ${nextCourse.title} →` : "Try a real transport bill →" }
    : { href: "/start-here", label: "← Go back to the basics" };
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [issue, setIssue] = useState(0);
  const [visited, setVisited] = useState(() => new Set([0]));
  const mobileOutline = useRef<HTMLDetailsElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  const answer = answers[slide.id];
  const revealed = answer !== undefined;
  const last = index === slides.length - 1;

  const chooseLesson = (target: number) => {
    if (mobileOutline.current) mobileOutline.current.open = false;
    if (target === index) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    } else setIndex(target);
  };

  const restart = () => {
    setAnswers({}); setIssue(0); setVisited(new Set([0])); setIndex(0);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    onRestart?.();
  };

  useEffect(() => {
    const followStepLink = () => {
      const target = slides.findIndex(item => item.id === window.location.hash.slice(1));
      if (target >= 0) setIndex(target);
    };
    followStepLink();
    window.addEventListener("hashchange", followStepLink);
    return () => window.removeEventListener("hashchange", followStepLink);
  }, [slides]);

  const next = useCallback(() => {
    if (slide.quiz && !revealed) {
      setAnswers((previous) => ({ ...previous, [slide.id]: -1 }));
    } else {
      setIndex((previous) => Math.min(slides.length - 1, previous + 1));
    }
  }, [slide, revealed, slides.length]);
  const back = useCallback(() => setIndex((previous) => Math.max(0, previous - 1)), []);

  useEffect(() => {
    setVisited((previous) => previous.has(index) ? previous : new Set([...previous, index]));
    if (firstRender.current) { firstRender.current = false; return; }
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable], summary, nav[aria-label="Civics 101 course outline"], details[open]')) return;
      if (event.key === "ArrowRight") { event.preventDefault(); next(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back]);

  return (
    <div className="grid flex-1 gap-6 min-[960px]:grid-cols-[224px_minmax(0,1fr)] min-[960px]:gap-8">
      <aside className="hidden self-start min-[960px]:sticky min-[960px]:top-8 min-[960px]:block" aria-labelledby="course-heading">
        <h2 id="course-heading" className="font-display text-2xl font-semibold text-navy-ink">Civics 101</h2>
        <details className="mt-3 rounded-xl border border-gray-200">
          <summary className="min-h-11 cursor-pointer px-3 py-3 text-xs font-semibold leading-relaxed text-navy-ink">Lesson {courseIndex + 1} of {COURSES.length} · See all lessons</summary>
          <div className="border-t border-gray-200 p-2"><CoursePath current={courseId} /></div>
        </details>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">{course?.description ?? "We’ll start with the news and work toward following an issue yourself."}</p>
        <Link href={related.href} className="mt-3 inline-flex min-h-10 items-center text-sm font-semibold text-navy-ink underline underline-offset-4 hover:text-crimson-ink">{related.label}</Link>
        <p className="mb-5 mt-3 text-xs text-gray-500">{visited.size} of {slides.length} steps visited</p>
        <CourseOutline index={index} visited={visited} onChoose={chooseLesson} chapters={chapters} />
      </aside>

      <div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col">
        <details ref={mobileOutline} className="primer-mobile-outline group mb-4 rounded-2xl border border-gray-200 bg-surface min-[960px]:hidden">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm text-navy-ink [&::-webkit-details-marker]:hidden">
            <span className="font-semibold">Civics 101 <span className="ml-1 font-normal text-gray-600">· Course outline</span></span>
            <span className="flex shrink-0 items-center gap-2 text-xs text-gray-500">{courseIndex + 1} / {COURSES.length}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></span>
          </summary>
          <div className="border-t border-gray-200 px-4 py-5">
            <p className="mb-2 text-xs font-semibold text-gray-500">Your learning path</p>
            <CoursePath current={courseId} />
            <p className="mb-4 mt-6 text-sm font-semibold text-navy-ink">In this lesson</p>
            <p className="mb-5 text-xs text-gray-500">{visited.size} of {slides.length} steps visited. You can start wherever you like.</p>
            <CourseOutline index={index} visited={visited} onChoose={chooseLesson} chapters={chapters} />
            <Link href={related.href} className="mt-5 inline-flex min-h-10 items-center text-sm font-semibold text-navy-ink underline underline-offset-4">{related.label}</Link>
          </div>
        </details>

        <div role="region" aria-roledescription="carousel" aria-label={course?.label ?? "A short introduction to Philippine politics"} className="flex flex-1 flex-col">
          <div className="primer-progress mb-5">
            <div className="mb-3 flex items-center justify-between gap-3 text-xs text-gray-600">
              <p>{slide.topic}</p>
              <p className="shrink-0 tabular-nums" aria-hidden="true">{index + 1} / {slides.length}</p>
            </div>
            <div role="progressbar" aria-label="Guide progress" aria-valuemin={1} aria-valuemax={slides.length} aria-valuenow={index + 1} aria-valuetext={`Step ${index + 1} of ${slides.length}`} className="flex gap-1.5">
              {slides.map((item, i) => <span key={item.id} className={`h-1 flex-1 rounded-full ${i === index ? "bg-navy-ink" : visited.has(i) ? "bg-navy-ink/40" : "bg-gray-200"}`} />)}
            </div>
          </div>

          <section
            key={slide.id}
            id={slide.id}
            aria-roledescription="slide"
            aria-label={`Step ${index + 1} of ${slides.length}`}
            className="primer-slide flex flex-1 flex-col justify-center rounded-3xl border border-gray-200 bg-surface p-5 sm:p-8"
            onTouchStart={(event) => {
              touch.current = null;
              if (event.touches.length !== 1 || (event.target as HTMLElement).closest("button, a, summary, input, textarea, select, label, [contenteditable]")) return;
              const point = event.touches[0];
              touch.current = { x: point.clientX, y: point.clientY };
            }}
            onTouchEnd={(event) => {
              const start = touch.current;
              touch.current = null;
              if (!start || event.touches.length) return;
              const point = event.changedTouches[0];
              const x = point.clientX - start.x;
              if (Math.abs(x) < 60 || Math.abs(x) < Math.abs(point.clientY - start.y) * 1.5) return;
              if (x < 0) next(); else back();
            }}
            onTouchCancel={() => { touch.current = null; }}
          >
            <h2 ref={heading} tabIndex={-1} className="font-display text-[1.75rem] font-semibold leading-[1.22] text-navy-ink outline-none sm:text-4xl">{slide.title}</h2>
            {slide.body && <p className="primer-copy mt-4 text-base leading-relaxed text-gray-700 sm:text-lg">{slide.body}</p>}

            {slide.scene && <Scene kind={slide.scene} />}
            {slide.id === "using-site" && <SiteInfographic />}
            {renderExtra?.(slide.id)}

            {slide.quiz && (
              <div className="primer-questions mt-6">
                <div role="group" aria-label="What do you think?" className="space-y-3">
                  {slide.quiz.options.map((option, i) => (
                    <button key={option} type="button" aria-pressed={answer === i} onClick={() => setAnswers((previous) => ({ ...previous, [slide.id]: i }))} className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-snug transition-colors ${answer === i ? "border-navy-ink bg-navy-ink/5 text-navy-ink" : "border-gray-200 text-gray-800 hover:border-navy-ink/50 hover:bg-gray-50"}`}>
                      <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${answer === i ? "border-navy-ink" : "border-gray-300"}`}>{answer === i && <span className="h-2.5 w-2.5 rounded-full bg-navy-ink" />}</span>
                      {option}
                    </button>
                  ))}
                </div>
                <div role="status" aria-live="polite" aria-atomic="true">
                  {revealed && <p className="mt-4 border-l-2 border-flag-yellow pl-4 text-[15px] leading-relaxed text-gray-700">{answer >= 0 && answer !== slide.quiz.correct ? "Not quite. " : ""}{slide.quiz.explanation}</p>}
                </div>
              </div>
            )}

            {last && !course && (
              <div className="mt-6">
                <IssuePicker selected={issue} onChange={setIssue} />
                <p className="mt-5 text-sm leading-relaxed text-gray-600">You can save bills to your Watchlist without an account.</p>
                <Link href={related.href} className="mt-3 inline-block py-2 text-sm font-semibold text-navy-ink underline underline-offset-4">{related.label}</Link>
              </div>
            )}
          </section>

          <div className={`primer-controls mt-5 flex items-center gap-4 ${index === 0 ? "justify-end" : "justify-between"}`} aria-label="Guide controls">
            <button type="button" onClick={back} disabled={index === 0} className="min-h-12 rounded-xl px-4 text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:hidden">← Back</button>
            {last ? (
              finishAction ?? <Link href={`/receipts?q=${encodeURIComponent(ISSUES[issue].query)}`} className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-crimson px-5 py-3 text-sm font-semibold text-white hover:bg-red-900">Show me the bills <span aria-hidden="true">→</span></Link>
            ) : (
              <button type="button" onClick={next} className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-crimson px-5 py-3 text-sm font-semibold text-white hover:bg-red-900">{index === 0 ? "Walk me through it" : slide.quiz && !revealed ? "Show me why" : slide.id === "using-site" ? "Let’s pick an issue" : "Next"}<span aria-hidden="true">→</span></button>
            )}
          </div>

          {slide.id !== "using-site" && <div className="primer-hint flex min-h-12 items-center justify-center py-3 text-center text-xs leading-relaxed text-gray-500">
            {slide.source ? <a href={slide.sourceUrl ?? "https://lawphil.net/consti/cons1987.html"} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-navy-ink">{slide.sourceUrl ? slide.source : `1987 Constitution · ${slide.source}`} ↗</a>
              : last ? <button type="button" onClick={restart} className="min-h-8 px-3 underline underline-offset-4 hover:text-navy-ink">Go through it again</button>
              : <p>You can swipe or use the arrow keys, and go at your own pace.</p>}
          </div>}
        </div>
      </div>
    </div>
  );
}

function Scene({ kind }: { kind: NonNullable<Slide["scene"]> }) {
  if (kind === "headline") return (
    <figure className="primer-scene mt-7 rounded-2xl bg-gray-50 px-5 py-6 sm:p-7">
      <figcaption className="mb-3 text-xs text-gray-500">Here’s an example headline</figcaption>
      <blockquote className="border-l-4 border-flag-yellow pl-4 font-display text-xl leading-relaxed text-gray-900 sm:text-2xl">“House passes a wage increase bill”</blockquote>
    </figure>
  );
  if (kind === "congress") return (
    <div className="primer-scene mt-7 rounded-2xl bg-gray-50 p-5" aria-label="The Senate and House must agree on the same text">
      <div className="grid grid-cols-2 gap-3 text-center text-sm font-semibold text-navy-ink"><p className="rounded-xl border border-gray-200 bg-surface p-4">Senate</p><p className="rounded-xl border border-gray-200 bg-surface p-4">House</p></div>
      <div className="mx-auto h-5 w-1/2 rounded-b-xl border-x border-b border-gray-300" aria-hidden="true" />
      <p className="mt-3 text-center text-sm text-gray-700">One agreed text goes to the President.</p>
    </div>
  );
  if (kind === "president") return (
    <div className="primer-scene mt-7 rounded-2xl bg-gray-50 p-5">
      <p className="mb-3 text-sm text-gray-600">The President can…</p>
      <div className="grid grid-cols-2 gap-3 text-center font-display text-xl font-semibold text-navy-ink"><p className="rounded-xl border border-gray-200 bg-surface py-4">Sign it</p><p className="rounded-xl border border-gray-200 bg-surface py-4">Veto it</p></div>
    </div>
  );
  if (kind === "record") return (
    <ol className="primer-scene mt-7 space-y-3 rounded-2xl bg-gray-50 p-5 text-sm text-gray-700">
      {["What would this bill change?", "Where does it stand, and as of when?", "What does the official record say?"].map((question, i) => <li key={question} className="flex items-start gap-3"><span className="font-semibold tabular-nums text-navy-ink">{i + 1}.</span>{question}</li>)}
    </ol>
  );
  return (
    <div className="primer-scene mt-7 flex items-center justify-center rounded-2xl bg-gray-50 p-6 text-navy-ink" aria-hidden="true">
      <svg width="160" height="100" viewBox="0 0 160 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        {kind === "courts" ? <><path d="M80 16v65m-28 5h56M40 30h80M47 30 32 60h30L47 30Zm66 0L98 60h30l-15-30ZM32 60c0 13 30 13 30 0m36 0c0 13 30 13 30 0" /><circle cx="80" cy="18" r="6" fill="#FCD116" stroke="none" /></> : <><path d="m39 33 41-20 41 20H39Zm5 9h72M49 42v35m20-35v35m22-35v35m20-35v35M39 84h82" /><path d="M75 28h10" stroke="#FCD116" strokeWidth="4" /></>}
      </svg>
    </div>
  );
}
