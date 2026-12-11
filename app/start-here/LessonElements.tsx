import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { BillLessonRecord } from "./curriculum";

export const lessonLink = "font-semibold text-navy-ink underline underline-offset-4 hover:text-crimson-ink";
export const lessonAction = "flex min-h-12 items-center justify-center gap-3 rounded-xl bg-crimson px-4 py-3 text-sm font-semibold text-white hover:bg-red-900";
export const lessonInput = "mt-3 w-full rounded-xl border border-gray-300 bg-surface px-3 py-3 text-base leading-relaxed text-gray-800 focus:border-navy-ink focus:outline-none focus:ring-2 focus:ring-navy-ink/20";

export const ISSUES = [
  { label: "What I earn", query: "minimum wage" },
  { label: "Healthcare", query: "health" },
  { label: "School costs", query: "education" },
  { label: "My commute", query: "transport" },
];

export function IssuePicker({ selected, onChange }: { selected: number; onChange: (index: number) => void }) {
  return (
    <div role="group" aria-label="Choose an issue to follow" className="grid grid-cols-2 gap-3">
      {ISSUES.map((item, i) => <button key={item.query} type="button" aria-pressed={selected === i} onClick={() => onChange(i)} className={`min-h-14 rounded-xl border px-3 py-3 text-sm font-medium ${selected === i ? "border-navy-ink bg-navy-ink/5 text-navy-ink" : "border-gray-200 text-gray-700 hover:border-navy-ink/50"}`}>{item.label}</button>)}
    </div>
  );
}

export function SavedBillStatus({ record }: { record: BillLessonRecord }) {
  const actionDate = record.status?.match(/\b\d{4}-\d{2}-\d{2}\b/g)?.sort().at(-1);
  return (
    <div className="mt-6 rounded-2xl bg-gray-50 p-5">
      <p className="text-xs font-semibold text-gray-500">CivicSync’s saved record · HB 11345</p>
      {record.status ? <p className="mt-3 text-base leading-relaxed text-navy-ink">{record.status.split(/(\b\d{4}-\d{2}-\d{2}\b)/g).map((part, i) => /^\d{4}-\d{2}-\d{2}$/.test(part) ? <span key={i} className="whitespace-nowrap">{part}</span> : part)}</p> : <p className="mt-3 text-sm leading-relaxed text-gray-700">There isn’t a saved status to show right now. Use the bill page or the House listing to check.</p>}
      <dl className="mt-4 grid gap-3 border-t border-gray-200 pt-4 text-sm sm:grid-cols-2">
        <div><dt className="text-xs text-gray-500">Saved copy refreshed</dt><dd className="mt-1 text-gray-800">{record.asOf ? <time dateTime={record.asOf}>{formatDate(record.asOf)}</time> : "Date unavailable"}</dd></div>
        <div><dt className="text-xs text-gray-500">Latest date in this status</dt><dd className="mt-1 text-gray-800">{actionDate ? <time dateTime={actionDate}>{formatDate(actionDate)}</time> : "No action date supplied"}</dd></div>
      </dl>
      <Link href="/bills/HB11345" target="_blank" rel="noreferrer" className={`mt-3 inline-block py-2 text-sm ${lessonLink}`}>Open the bill’s record ↗</Link>
    </div>
  );
}
