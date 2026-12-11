/** Browser regression checks for the learning path, interactive steps and private draft.
 * node scripts/civics.mts [baseUrl]; CIVICS_FULL=1 checks five viewport/theme combinations.
 */
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import puppeteer from "puppeteer-core";
import { COURSES } from "../app/start-here/curriculum.ts";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const origin = new URL(BASE).origin;
const chrome = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find(path => path && existsSync(path));
if (!chrome) throw new Error("Chrome not found; set CHROME_PATH");
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const billSnapshot = JSON.parse(readFileSync(new URL("../data/search/bills-20.json", import.meta.url), "utf8"));
const profiles = process.env.CIVICS_FULL ? [[1280, 900, "light"], [1001, 900, "dark"], [768, 1024, "light"], [390, 844, "light"], [320, 640, "dark"]] as const : [[1280, 900, "light"], [390, 844, "dark"]] as const;
const answers: Record<string, Record<number, number>> = { basics: { 2: 1, 7: 1, 8: 1 }, transport: { 6: 0 }, claims: { 3: 0, 5: 1, 6: 1, 7: 0 }, "take-part": { 2: 1, 5: 0 }, "who-to-ask": { 2: 0, 3: 1, 5: 0, 6: 1 } };
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--no-sandbox"] });
await browser.defaultBrowserContext().overridePermissions(origin, ["clipboard-read", "clipboard-write", "clipboard-sanitized-write"]);
try {
  for (const [width, height, theme] of profiles) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, isMobile: width < 600, hasTouch: width < 600 });
    await page.setBypassServiceWorker(true);
    await page.setRequestInterception(true);
    page.on("request", request => request.url().startsWith(origin) || request.url().startsWith("data:") ? request.continue() : request.abort());
    await page.evaluateOnNewDocument(theme => { localStorage.setItem("civicsync:theme", theme); localStorage.setItem("civicsync:install-dismissed", "1"); }, theme);
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(String(error)));
    const waitStep = (step: number) => page.waitForFunction(step => document.querySelector("[role=progressbar]")?.getAttribute("aria-valuenow") === String(step), {}, step);
    const forward = () => page.click(".primer-controls > button:last-child");
    const back = () => page.click(".primer-controls > button:first-child");
    const chapter = async (label: string) => {
      if (width < 960) await page.click(".primer-mobile-outline > summary");
      const root = width >= 960 ? "aside" : ".primer-mobile-outline";
      for (const button of await page.$$(`${root} nav[aria-label="Civics 101 course outline"] button`)) {
        if ((await button.evaluate(element => element.textContent))?.includes(label)) { await button.click(); return; }
      }
      throw new Error(`Outline entry missing: ${label}`);
    };
    let savedDraft = "";
    for (const [courseIndex, course] of COURSES.entries()) {
      await page.goto(BASE + course.href, { waitUntil: "load" });
      await waitStep(1);
      const summary = width >= 960 ? "aside > details > summary" : ".primer-mobile-outline > summary";
      await page.click(summary);
      const path = `${width >= 960 ? "aside" : ".primer-mobile-outline"} nav[aria-label="Civics 101 learning path"]`;
      assert.equal(await page.$$eval(path + " a", links => links.length), COURSES.length);
      assert.equal(await page.$eval(path + ' [aria-current="page"]', link => link.getAttribute("href")), course.href);
      await page.click(summary);
      assert.equal(await page.$$eval('section[aria-roledescription="slide"]', slides => slides.length), 1);
      const count = Number(await page.$eval("[role=progressbar]", element => element.getAttribute("aria-valuemax")));
      const heights: number[] = [];
      for (let step = 1; step <= count; step++) {
        await waitStep(step);
        if (course.id === "basics" && step === count - 1) { assert(await page.$(".site-infographic")); assert(!await page.$('[aria-label="Choose an issue to follow"]')); }
        if (course.id === "transport" && step === 7) await page.click("input[type=checkbox]");
        if (course.id === "transport" && step === 8) { await page.click("fieldset button:nth-child(2)"); assert.match(await page.$eval("section [role=status]", element => element.textContent || ""), /Take another look/); await page.click("fieldset button:first-child"); assert.match(await page.$eval("section [role=status]", element => element.textContent || ""), /You’ve practised/); }
        if (course.id === "claims" && step === 2) {
          for (const button of await page.$$("section button[aria-expanded]")) { await button.click(); assert.equal(await button.evaluate(element => element.getAttribute("aria-expanded")), "true"); }
          await back(); await waitStep(1); await forward(); await waitStep(2);
          assert.equal(await page.$$eval('section button[aria-expanded="true"]', buttons => buttons.length), 2);
        }
        if (course.id === "take-part" && step === 3) {
          await page.type("#civic-context", "I would like to understand who handles complaints after a bus breakdown.");
          await page.keyboard.press("ArrowRight"); await waitStep(step);
          await page.keyboard.press("ArrowLeft"); await waitStep(step);
        }
        if (course.id === "take-part" && step === 4) await page.click("input[type=checkbox]");
        if (course.id === "take-part" && step === 6) await page.type("#civic-question", "Could you explain how complaints would be handled under this proposal?");
        if (course.id === "take-part" && step === 7) {
          savedDraft = await page.$eval("#civic-draft", element => (element as HTMLTextAreaElement).value);
          assert.match(savedDraft, /under this proposal/);
          assert.match(savedDraft, /HB11345.pdf/);
          for (const button of await page.$$("section button")) if ((await button.evaluate(element => element.textContent))?.includes("Copy my draft")) await button.click();
          await page.waitForFunction(() => document.querySelector("section [role=status]")?.textContent?.trim());
          assert.match(await page.$eval("section [role=status]", element => element.textContent || ""), /Copied/);
          assert.equal(await page.evaluate(() => navigator.clipboard.readText()), savedDraft);
          await back(); await waitStep(6);
          assert.match(await page.$eval("#civic-question", element => (element as HTMLTextAreaElement).value), /under this proposal/);
          await forward(); await waitStep(7);
        }
        const correct = answers[course.id]?.[step];
        if (correct !== undefined) {
          await page.click(`.primer-questions button:nth-child(${2 - correct})`);
          assert.match(await page.$eval(".primer-questions [role=status]", element => element.textContent || ""), /^Not quite/);
          await page.click(`.primer-questions button:nth-child(${correct + 1})`);
          assert.doesNotMatch(await page.$eval(".primer-questions [role=status]", element => element.textContent || ""), /^Not quite/);
        }
        await page.evaluate(async () => Promise.all(document.getAnimations().map(animation => animation.finished.catch(() => {}))));
        await page.evaluate(axe);
        const violations = await page.evaluate(async () => {
          // @ts-expect-error axe is injected above
          return (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"] })).violations.filter((item: any) => ["serious", "critical"].includes(item.impact)).map((item: any) => ({ id: item.id, nodes: item.nodes.map((node: any) => node.target) }));
        });
        assert.deepEqual(violations, [], `${course.id} step ${step}, ${width}px`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, "Horizontal overflow");
        heights.push(await page.evaluate(() => document.documentElement.scrollHeight));
        if (process.env.ARTIFACT_DIR && [1, count].includes(step)) { mkdirSync(process.env.ARTIFACT_DIR, { recursive: true }); await page.screenshot({ path: `${process.env.ARTIFACT_DIR}/${course.id}-${width}-step-${step}.png`, fullPage: true }); }
        if (step < count) await forward();
      }
      if (["transport", "claims", "take-part"].includes(course.id)) assert.equal(await page.$eval(".primer-controls > a", link => link.getAttribute("href")), COURSES[courseIndex + 1].href);
      if (course.id === "who-to-ask") {
        await page.click('[aria-label="Choose an issue to follow"] button:nth-child(2)');
        assert.equal(await page.$eval(".primer-controls > a", link => link.getAttribute("href")), "/receipts?q=health");
        await page.click('section a[href="/start-here/take-part#participation-draft"]'); await waitStep(7);
        await page.waitForFunction(expected => (document.querySelector("#civic-draft") as HTMLTextAreaElement)?.value === expected, {}, savedDraft);
        assert.equal(await page.$eval("#civic-draft", element => (element as HTMLTextAreaElement).value), savedDraft, "Draft lost between lessons");
        for (const button of await page.$$("section button")) if ((await button.evaluate(element => element.textContent))?.includes("Clear draft")) await button.click();
        assert.equal(await page.$eval("section button", element => (element as HTMLButtonElement).disabled), true, "Empty question could be copied");
        await page.waitForFunction(() => JSON.parse(sessionStorage.getItem("civicsync:civics-draft") || "null")?.question === "");
        await page.reload({ waitUntil: "load" }); await waitStep(7);
        await chapter("Prepare your message"); await waitStep(5); await forward(); await waitStep(5); await forward(); await waitStep(6);
        assert.equal(await page.$eval("#civic-question", element => (element as HTMLTextAreaElement).value), "", "Clear did not remove saved question");
      } else if (course.id !== "take-part") {
        await page.click(".primer-hint button"); await waitStep(1);
        if (course.id === "claims") { await forward(); await waitStep(2); assert.equal(await page.$$eval('section button[aria-expanded="true"]', buttons => buttons.length), 0, "Restart retained disclosures"); }
      }
      console.log(JSON.stringify({ course: course.id, width, height, theme, slideHeights: heights, result: "passed" }));
    }
    await page.goto(BASE + "/about", { waitUntil: "load" });
    assert((await page.$eval('section[aria-labelledby="tracker-figures-heading"]', element => element.textContent))?.includes(billSnapshot.bills.length.toLocaleString("en-PH")), "About bill count drifted from the nightly snapshot");
    assert((await page.$$eval('section[aria-labelledby="tracker-figures-heading"] time', elements => elements.map(element => element.getAttribute("datetime")))).includes(billSnapshot.date), "About date drifted from the bill count");
    assert.deepEqual(errors, [], "Browser errors");
    await page.close();
  }
} finally { await browser.close(); }
console.log("Civics path, all slides, quiz feedback, draft editing/copy/retention/clearing, restarts, responsive layout and accessibility passed.");
