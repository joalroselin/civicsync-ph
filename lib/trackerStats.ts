import "server-only";
import { indexStats } from "./billIndex";
import { lawmakerData } from "./lawmakers";
import { allLaws, lawsUpdated } from "./laws";

export type TrackerStat = { key: string; value: number | null; label: string; asOf: string | null };

/** Date of the source snapshot in the site's timezone, never the page/build date. */
export function snapshotDate(value: string): string | null {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(value));
}

export function getTrackerStats(): TrackerStat[] {
  const bills = indexStats();
  return [
    { key: "bills", value: bills.date && bills.total > 0 ? bills.total : null, label: "bills this Congress", asOf: snapshotDate(bills.date) },
    { key: "lawmakers", value: lawmakerData.members.length || null, label: "lawmakers in the tracker", asOf: snapshotDate(lawmakerData.generatedAt) },
    { key: "laws", value: allLaws.length, label: "laws tracked this Congress", asOf: snapshotDate(lawsUpdated) },
  ];
}

/** A shared date is shown only when every displayed figure comes from that day. */
export function sharedStatsDate(stats: TrackerStat[]): string | null {
  const first = stats[0]?.asOf;
  return first && stats.every(stat => stat.asOf === first && stat.value !== null) ? first : null;
}
