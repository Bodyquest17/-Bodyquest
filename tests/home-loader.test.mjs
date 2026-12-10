import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

// The helpers are standalone. Transpile to an in-memory ESM module, so these
// tests also run on Node versions without built-in TypeScript stripping.
async function importHelper(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } });
  return import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));
}

const {
  startHomeBoot, pendingHomeProgress,
  HOME_AUTH_TIMEOUT_MS, HOME_FINISH_TARGET_MS, HOME_FINISH_MIN_MS,
  HOME_COUNT_STEP_MS, HOME_READY_HOLD_MS, HOME_NAV_TIMEOUT_MS,
} = await importHelper("../lib/home-boot.ts");
const {
  HOME_COPY, HOME_LANGUAGE_OPTIONS, INTRO_GREETINGS, introGreeting, selectHomeLanguage, homeDirection, formatHomeProgress,
} = await importHelper("../lib/home-locale.ts");

const flush = async () => {
  for (let i = 0; i < 8; i++) await Promise.resolve();
};

function setup(context, check, reduced = false) {
  context.mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"] });
  const events = [];
  const stop = startHomeBoot(check, {
    onProgress: (progress) => events.push(progress),
    onReveal: () => events.push("home"),
    onDashboard: () => events.push("dashboard"),
  }, reduced);
  return { events, stop, tick: (ms) => context.mock.timers.tick(ms) };
}

test("all ten home/intro translations have the same complete keys", () => {
  const codes = ["de", "en", "tr", "ar", "fr", "es", "it", "pl", "uk", "ru"];
  assert.deepEqual(HOME_LANGUAGE_OPTIONS.map(([code]) => code), codes);
  assert.deepEqual(Object.keys(HOME_COPY), codes);
  for (const [locale, copy] of Object.entries(HOME_COPY)) {
    assert.deepEqual(Object.keys(copy), ["welcome", "loading", "progress", "language", "headline", "summary", "start", "signIn"], locale);
    assert.ok(Object.values(copy).every((value) => typeof value === "string" && value.trim()), locale);
  }
  assert.equal(new Set(Object.values(HOME_COPY).map((copy) => copy.progress)).size, 10);
  assert.deepEqual(Object.values(HOME_COPY).map(copy=>copy.welcome), ["Hallo","Hello","Merhaba","مرحبًا","Bonjour","Hola","Ciao","Cześć","Привіт","Привет"]);
});

test("the visual intro uses 14 distinct greetings, with Greek included and Turkish exactly seventh", () => {
  const steps = INTRO_GREETINGS.length;
  assert.equal(steps, 14);
  const visited = Array.from({length: steps}, (_, step) => introGreeting((step + .5) * 100 / steps));
  assert.deepEqual(visited.map(({language, text}) => [language, text]), INTRO_GREETINGS);
  assert.equal(new Set(visited.map(({language}) => language)).size, steps);
  assert.deepEqual(visited[5], {language:"el", text:"Γεια σου", direction:"ltr"});
  assert.deepEqual(visited[6], {language:"tr", text:"Merhaba", direction:"ltr"});
  assert.equal(visited[7].direction, "rtl");
  assert.deepEqual(introGreeting(100), visited.at(-1));
  assert.deepEqual(introGreeting(120), visited.at(-1));
  assert.deepEqual(introGreeting(-1), visited[0]);
  assert.deepEqual(introGreeting(NaN), visited[0]);
  for (const extra of ["el", "pt", "nl", "ja"]) {
    assert.equal(Object.hasOwn(HOME_COPY, extra), false, "greeting-only language: " + extra);
  }
});

test("saved locale takes precedence; browser order, regions and fallback work", () => {
  assert.equal(selectHomeLanguage("ar", ["de-DE"]), "ar");
  assert.equal(selectHomeLanguage(null, ["nl-NL", "fr-CA", "ar-SA"]), "fr");
  assert.equal(selectHomeLanguage("invalid", ["UK-ua"]), "uk");
  assert.equal(selectHomeLanguage(null, ["ko-KR"]), "en");
  assert.equal(homeDirection("ar"), "rtl");
  assert.equal(homeDirection("uk"), "ltr");
  assert.equal(formatHomeProgress("en", 100), "100%");
  assert.equal(formatHomeProgress("ar", 85), new Intl.NumberFormat("ar", { style: "percent" }).format(.85));
});

test("progress starts at zero and cannot report 100 while auth is pending", async (context) => {
  const { events, stop, tick } = setup(context, () => new Promise(() => {}));
  assert.equal(pendingHomeProgress(0), 0);
  assert.ok(pendingHomeProgress(100) < pendingHomeProgress(1_500));
  assert.ok(pendingHomeProgress(99_000) <= 90);
  tick(1_500);
  assert.ok(events.some((e) => typeof e === "number" && e > 0));
  assert.ok(events.every((e) => e <= 90));
  stop();
});

test("fast guest boot renders intermediate percentages in strictly increasing order before 100", async (context) => {
  const { events, stop, tick } = setup(context, async () => false);
  await flush();
  assert.deepEqual(events, []);
  for (let elapsed = HOME_COUNT_STEP_MS; elapsed < HOME_FINISH_TARGET_MS; elapsed += HOME_COUNT_STEP_MS) {
    tick(HOME_COUNT_STEP_MS);
    assert.ok((events.at(-1) ?? 0) < 100);
  }
  assert.ok(events.length >= 5);
  assert.equal(new Set([0, ...events].map(progress => introGreeting(progress).language)).size, INTRO_GREETINGS.length);
  tick(HOME_FINISH_TARGET_MS % HOME_COUNT_STEP_MS || HOME_COUNT_STEP_MS);
  assert.equal(events.at(-1), 100);
  assert.ok(events.every((value, i) => value > (events[i - 1] ?? 0)));
  tick(HOME_READY_HOLD_MS);
  assert.deepEqual(events.slice(-2), [100, "home"]);
  stop();
});

test("signed-in visitor is redirected after 100, with an escape hatch if navigation stalls", async (context) => {
  const { events, stop, tick } = setup(context, async () => true);
  await flush();
  tick(HOME_FINISH_TARGET_MS);
  assert.equal(events.at(-1), 100);
  tick(HOME_READY_HOLD_MS);
  assert.deepEqual(events.slice(-2), [100, "dashboard"]);
  tick(HOME_NAV_TIMEOUT_MS);
  assert.deepEqual(events.slice(-2), ["dashboard", "home"]);
  stop();
});

test("a hung auth check releases the loader and still permits a late dashboard redirect", async (context) => {
  let finish;
  const { events, stop, tick } = setup(context, () => new Promise((resolve) => { finish = resolve; }));
  await flush();
  tick(HOME_AUTH_TIMEOUT_MS);
  assert.ok(events.every((event) => event < 100));
  tick(HOME_FINISH_MIN_MS);
  assert.equal(events.at(-1), 100);
  tick(HOME_READY_HOLD_MS);
  assert.equal(events.at(-1), "home");
  finish(true);
  await flush();
  assert.equal(events.at(-1), "dashboard");
  stop();
});

test("slow auth resumes at the previously displayed progress, then finishes quickly", async (context) => {
  let finish;
  const { events, stop, tick } = setup(context, () => new Promise((resolve) => { finish = resolve; }));
  await flush();
  tick(1_200);
  const lastPending = events.at(-1);
  assert.ok(lastPending > 0 && lastPending <= 90);
  finish(false);
  await flush();
  tick(2 * HOME_COUNT_STEP_MS);
  assert.ok(events.at(-1) > lastPending && events.at(-1) < 100);
  tick(Math.max(HOME_FINISH_MIN_MS, HOME_FINISH_TARGET_MS - 1200) - 2 * HOME_COUNT_STEP_MS);
  assert.equal(events.at(-1), 100);
  stop();
});

test("reduced motion skips the estimate and the display hold, even on a synchronous auth error", async (context) => {
  const { events, stop, tick } = setup(context, () => { throw new Error("Missing auth config"); }, true);
  await flush();
  assert.deepEqual(events, [100]);
  tick(0);
  assert.deepEqual(events, [100, "home"]);
  stop();
});

test("cleanup cancels timers and ignores an auth result after unmount", async (context) => {
  let finish;
  const { events, stop, tick } = setup(context, () => new Promise((resolve) => { finish = resolve; }));
  await flush();
  stop();
  tick(HOME_AUTH_TIMEOUT_MS + HOME_NAV_TIMEOUT_MS + HOME_READY_HOLD_MS);
  finish(true);
  await flush();
  assert.deepEqual(events, []);
});

test("cleanup stops the in-progress finish animation", async (context) => {
  const { events, stop, tick } = setup(context, async () => true);
  await flush();
  tick(2 * HOME_COUNT_STEP_MS);
  const last = events.at(-1);
  assert.ok(last > 0 && last < 100);
  stop();
  tick(HOME_FINISH_TARGET_MS + HOME_READY_HOLD_MS + HOME_NAV_TIMEOUT_MS);
  assert.deepEqual(events, [last]);
});
