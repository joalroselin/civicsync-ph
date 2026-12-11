import { afterEach, describe, expect, it } from "vitest";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const temporary: string[] = [];
afterEach(() => temporary.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

/** Run the real standalone job in an isolated checkout, with HTTP failures at the source boundary. */
function runNightly(mode: "outage" | "count-failure" | "incomplete" | "empty-authors" | "recoverable-page") {
  const dir = mkdtempSync(join(tmpdir(), "civicsync-nightly-"));
  temporary.push(dir);
  for (const folder of ["scripts", "lib", "data/status", "data/search"]) mkdirSync(join(dir, folder), { recursive: true });
  for (const file of ["scripts/build-lawmakers.mts", "lib/authorMatch.ts"]) cpSync(new URL(`../${file}`, import.meta.url), join(dir, file));
  const previous = {
    generatedAt: "2026-10-01T00:00:00Z", congress: 20, billsScanned: 1,
    members: [
      { id: "brian-id", name: "Brian Daniel Llamanzares", lastName: "Llamanzares", chamber: "house", officialProfileUrl: "https://congress.gov.ph/house-members/view/K001", congresses: [{ congress: 20, bills: 1 }, { congress: 19, bills: 42 }] },
      { id: "maria-id", name: "Maria Santos", lastName: "Santos", chamber: "house", officialProfileUrl: null, congresses: [{ congress: 20, bills: 1 }, { congress: 18, bills: 17 }] },
      { id: "juan-id", name: "Juan Santos", lastName: "Santos", chamber: "house", officialProfileUrl: null, congresses: [{ congress: 20, bills: 1 }, { congress: 18, bills: 99 }] },
    ],
  };
  writeFileSync(join(dir, "data/lawmakers.json"), JSON.stringify(previous));
  writeFileSync(join(dir, "data/status/latest.json"), JSON.stringify({ date: "2026-10-01", bills: { "HB00001": { s: "Filed", c: "house" } } }));
  writeFileSync(join(dir, "data/search/bills-20.json"), "previous search index");
  writeFileSync(join(dir, "mock.mjs"), `
    import { appendFileSync } from 'node:fs';
    const mode = ${JSON.stringify(mode)};
    const timer = globalThis.setTimeout;
    let pageTwoAttempts = 0;
    globalThis.setTimeout = (fn, ms, ...args) => timer(fn, 0, ...args);
    globalThis.fetch = async (input) => {
      const url = new URL(input);
      appendFileSync(new URL('./requests.log', import.meta.url), url.href + '\\n');
      const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
      if (url.hostname === 'open-congress-api.bettergov.ph') {
        if (mode === 'outage') return json({ error: 'upstream unavailable' }, 500);
        if (url.pathname.endsWith('/documents')) return json({}, 500);
        if (url.pathname.endsWith('/people/brian-id')) return json({ data: { congresses_served: [{ congress_number: 19 }, { congress_number: 20 }] } });
        if (url.pathname.endsWith('/people')) return json({ data: [{ id: 'brian-id', first_name: 'Brian Daniel', last_name: 'Llamanzares', congress_website_author_keys: ['K001'] }], pagination: { has_more: false } });
        return json({ data: [] });
      }
      if (url.pathname.endsWith('/authors')) return json({ items: mode === 'empty-authors' ? [] : [
        { canonicalName: 'POE, BRIAN', chamber: 'house', officialMemberId: 'K001', officialProfileUrl: 'https://congress.gov.ph/house-members/view/K001', billCount: 7 },
        { canonicalName: 'SANTOS, MARIA', chamber: 'house', billCount: 3 },
        { canonicalName: 'REYES, NEW MEMBER', chamber: 'house', billCount: 1 }
      ] });
      if (url.pathname.endsWith('/measures')) {
        const page = Number(url.searchParams.get('page'));
        if (page === 2 && mode === 'recoverable-page' && ++pageTwoAttempts <= 4) return json({}, 503);
        if (page === 2 && mode === 'incomplete') return json({}, 503);
        return json({ meta: { total: mode === 'incomplete' ? 100 : 2, perPage: 1 }, items: [{
          number: 'HB' + String(page).padStart(5, '0'), chamber: 'house', title: 'Test proposal',
          status: page === 1 ? 'Pending in the Committee' : 'Filed', filedAt: '2026-10-02',
          authorCredits: [{ name: 'POE, BRIAN' }, { name: 'SANTOS, MARIA' }]
        }] });
      }
      throw new Error('Unexpected request: ' + url);
    };
  `);
  const result = spawnSync(process.execPath, ["--import", join(dir, "mock.mjs"), join(dir, "scripts/build-lawmakers.mts")], { encoding: "utf8", timeout: 15_000 });
  if (result.error) throw result.error;
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), "utf8"));
  return { dir, result, read, previous, requests: readFileSync(join(dir, "requests.log"), "utf8").trim().split("\n") };
}

describe("nightly data during upstream failures", () => {
  it("refreshes bills during an Open Congress 500 without losing identities or earlier counts", () => {
    const { result, read, requests } = runNightly("outage");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("Open Congress unavailable");
    const members = read("data/lawmakers.json").members;
    const brian = members.find((m: any) => m.id === "brian-id");
    expect(brian.name).toBe("Brian Daniel Llamanzares");
    expect(brian.congresses).toEqual([{ congress: 20, bills: 7 }, { congress: 19, bills: 42 }]);
    expect(brian.totalOnRecord).toBe(49);
    expect(brian.coAuthors).toEqual([{ id: "maria-id", name: "Maria Santos", count: 2 }]);
    expect(members.find((m: any) => m.id === "maria-id").totalOnRecord).toBe(20);
    expect(members.find((m: any) => m.lastName === "REYES").id).toBeNull();
    expect(requests.filter((url) => url.includes("bettergov.ph"))).toHaveLength(4); // One retried list, no per-member storm.
    expect(read("data/status/latest.json").bills.HB00001.s).toBe("Pending in the Committee");
    expect(read("data/status/changes.json").changes[0].from).toBe("Filed");
    expect(read("data/search/bills-20.json").bills).toHaveLength(2);
  });

  it("preserves a historical count when the people list works but a count lookup fails", () => {
    const { result, read } = runNightly("count-failure");
    expect(result.status, result.stderr).toBe(0);
    expect(read("data/lawmakers.json").members.find((m: any) => m.id === "brian-id").congresses)
      .toEqual([{ congress: 20, bills: 7 }, { congress: 19, bills: 42 }]);
  });

  it("recovers a page that stays down through the initial retries, then returns after the scan", () => {
    const { result, read } = runNightly("recoverable-page");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("Retrying 1 failed bill pages one at a time");
    expect(result.stdout).toContain("Recovered bill page 2");
    expect(read("data/status/latest.json").count).toBe(2);
    expect(read("data/search/bills-20.json").bills).toHaveLength(2);
  });

  it.each(["incomplete", "empty-authors"] as const)("leaves every saved file untouched for %s source data", (mode) => {
    const { result, read, dir, previous } = runNightly(mode);
    expect(result.status).toBe(1);
    if (mode === "incomplete") {
      expect(result.stdout).toContain("99 bills read of 100");
      expect(result.stderr).toContain("failed pages: 2");
    }
    expect(read("data/lawmakers.json")).toEqual(previous);
    expect(read("data/status/latest.json").date).toBe("2026-10-01");
    expect(readFileSync(join(dir, "data/search/bills-20.json"), "utf8")).toBe("previous search index");
  });
});
