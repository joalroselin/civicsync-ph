const STEPS = [
  { title: "Find a bill or lawmaker", body: "Search by an issue, a name, or a bill number." },
  { title: "Read the record", body: "See what’s proposed, who filed it, and where it stands." },
  { title: "Keep following it", body: "Save a bill to your Watchlist and check back for changes." },
  { title: "Share what you find", body: "Send someone the record so you can talk about the details." },
];

/** Real text and simple icons keep the infographic readable at any size. */
export function SiteInfographic() {
  return (
    <figure className="site-infographic mt-6">
      <figcaption className="sr-only">Four ways to use CivicSync, from finding a record to sharing it.</figcaption>
      <ol className="grid gap-4 sm:grid-cols-2 sm:gap-5">
        {STEPS.map((step, i) => (
          <li key={step.title} className={`relative flex items-start gap-3 rounded-2xl border border-gray-200 bg-gray-50 p-3 ${i === 2 ? "sm:col-start-2 sm:row-start-2" : i === 3 ? "sm:col-start-1 sm:row-start-2" : ""}`}>
            <span aria-hidden="true" className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-ink/5 text-navy-ink">
              <InfographicIcon step={i} />
              <span className="absolute -left-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-flag-yellow text-[10px] font-semibold text-navy">{i + 1}</span>
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold leading-snug text-navy-ink">{step.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">{step.body}</p>
            </div>
            {i < STEPS.length - 1 && (
              <span aria-hidden="true" className={`pointer-events-none absolute -bottom-4 left-7 grid h-4 w-3 place-items-center text-sm text-gray-500 ${i === 0 ? "sm:-right-5 sm:bottom-auto sm:left-auto sm:top-1/2 sm:w-5 sm:-translate-y-1/2" : i === 1 ? "sm:-bottom-5 sm:left-1/2 sm:h-5 sm:-translate-x-1/2" : "sm:-left-5 sm:bottom-auto sm:top-1/2 sm:w-5 sm:-translate-y-1/2"}`}>
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">{i === 0 ? "→" : i === 1 ? "↓" : "←"}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function InfographicIcon({ step }: { step: number }) {
  return (
    <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {step === 0 ? <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>
        : step === 1 ? <><path d="M7 3h8l4 4v14H5V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 12h6M9 16h4" /></>
        : step === 2 ? <><path d="M6 3h12v18l-6-4-6 4V3Z" /><path d="M9 8h6M9 11h4" /></>
        : <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" /></>}
    </svg>
  );
}
