import "server-only";
import { indexedBill, indexDate } from "@/lib/billIndex";
import type { BillLessonRecord } from "./curriculum";

export function transportRecord(): BillLessonRecord {
  const bill = indexedBill("HB11345");
  return { status: bill?.s || null, asOf: bill ? indexDate() || null : null };
}
