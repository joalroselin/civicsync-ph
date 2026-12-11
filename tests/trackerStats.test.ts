import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/billIndex", () => ({ indexStats: () => ({ total: 15001, date: "2026-12-13" }) }));
vi.mock("@/lib/lawmakers", () => ({ lawmakerData: { generatedAt: "2026-12-12T20:00:00Z", members: [{}, {}] } }));
vi.mock("@/lib/laws", () => ({ lawsUpdated: "2026-12-11T20:00:00Z", allLaws: [{}] }));
import { getTrackerStats, sharedStatsDate, snapshotDate } from "@/lib/trackerStats";

describe("tracker figures and their source dates", () => {
  it("updates the bill count and date from the same snapshot", () => {
    expect(getTrackerStats()[0]).toMatchObject({ value: 15001, asOf: "2026-12-13" });
  });
  it("keeps each source's date when only some snapshots have refreshed", () => {
    const stats = getTrackerStats();
    expect(stats.map(stat => stat.asOf)).toEqual(["2026-12-13", "2026-12-13", "2026-12-12"]);
    expect(sharedStatsDate(stats)).toBeNull();
  });
  it("shows a shared date only for figures verified on the same day", () => {
    const stats = getTrackerStats().slice(0, 2);
    expect(sharedStatsDate(stats)).toBe("2026-12-13");
    expect(sharedStatsDate([{ ...stats[0], value: null }])).toBeNull();
  });
  it("uses Manila's calendar date for UTC timestamps", () => {
    expect(snapshotDate("2026-12-11T22:43:31Z")).toBe("2026-12-12");
    expect(snapshotDate("2026-12-11")).toBe("2026-12-11");
  });
  it("does not replace a missing date with the current date", () => {
    expect(snapshotDate("")).toBeNull();
    expect(snapshotDate("unavailable")).toBeNull();
  });
});
