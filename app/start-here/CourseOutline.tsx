export type Chapter = {
  title: string;
  description: string;
  lessons: { index: number; label: string }[];
};

export const CHAPTERS: Chapter[] = [
  {
    title: "Make sense of the news",
    description: "Tell a proposal from a law.",
    lessons: [{ index: 0, label: "Start with a headline" }, { index: 1, label: "What the headline tells you" }],
  },
  {
    title: "Know who does what",
    description: "Find out where decisions happen.",
    lessons: [{ index: 2, label: "Congress" }, { index: 3, label: "The President" }, { index: 4, label: "Government agencies" }, { index: 5, label: "The courts" }],
  },
  {
    title: "Read a lawmaker’s record",
    description: "Look beyond the headline numbers.",
    lessons: [{ index: 6, label: "Bill counts" }, { index: 7, label: "Authorship and votes" }],
  },
  {
    title: "Check the source",
    description: "See what the evidence actually says.",
    lessons: [{ index: 8, label: "The official record" }],
  },
  {
    title: "Follow an issue",
    description: "Put what you’ve learned to use.",
    lessons: [{ index: 9, label: "What you can do here" }, { index: 10, label: "Choose where to start" }],
  },
];

export function CourseOutline({ index, visited, onChoose, chapters = CHAPTERS }: { index: number; visited: ReadonlySet<number>; onChoose: (index: number) => void; chapters?: Chapter[] }) {
  return (
    <nav aria-label="Civics 101 course outline">
      <ol>
        {chapters.map((chapter, i) => {
          const current = chapter.lessons.some((lesson) => lesson.index === index);
          const seen = chapter.lessons.filter((lesson) => visited.has(lesson.index)).length;
          const allSeen = seen === chapter.lessons.length;
          return (
            <li key={chapter.title} className="relative pb-5 pl-10 last:pb-0">
              {i < chapters.length - 1 && <span aria-hidden="true" className={`absolute bottom-0 left-[13px] top-7 w-px ${allSeen ? "bg-navy-ink/40" : "bg-gray-200"}`} />}
              <button
                type="button"
                onClick={() => onChoose(chapter.lessons[0].index)}
                aria-label={`${chapter.title}${allSeen ? ", all lessons visited" : ""}`}
                className="group -my-1 block min-h-11 w-full rounded-lg py-1 text-left"
              >
                <span aria-hidden="true" className={`absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full border text-xs font-semibold ${current ? "border-navy bg-navy text-white ring-4 ring-navy-ink/10" : allSeen ? "border-navy-ink/40 text-navy-ink" : "border-gray-200 bg-paper text-gray-500"}`}>
                  {allSeen && !current ? <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m3 8 3 3 7-7" /></svg> : i + 1}
                </span>
                <span className={`block text-sm leading-snug group-hover:text-navy-ink ${current ? "font-semibold text-navy-ink" : "font-medium text-gray-700"}`}>{chapter.title}</span>
                <span className="mt-1 block text-xs leading-relaxed text-gray-500">{chapter.description}</span>
              </button>
              {current && (
                <ol className="mt-3 space-y-0.5">
                  {chapter.lessons.map((lesson) => (
                    <li key={lesson.index}>
                      <button type="button" aria-current={lesson.index === index ? "step" : undefined} onClick={() => onChoose(lesson.index)} className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs leading-snug ${lesson.index === index ? "bg-navy-ink/5 font-semibold text-navy-ink" : "text-gray-600 hover:bg-gray-100 hover:text-navy-ink"}`}>
                        <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${lesson.index === index ? "bg-navy-ink" : visited.has(lesson.index) ? "bg-navy-ink/40" : "bg-gray-300"}`} />
                        {lesson.label}
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
