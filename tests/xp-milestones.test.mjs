import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function asModule(path, dependencies = {}) {
  let source = readFileSync(new URL(path, import.meta.url), "utf8");
  for (const [from, to] of Object.entries(dependencies)) source = source.replaceAll('"' + from + '"', '"' + to + '"');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
  });
  return "data:text/javascript;base64," + Buffer.from(outputText).toString("base64");
}

const xpModule = asModule("../lib/xp.ts"), ranksModule = asModule("../lib/ranks.ts");
const { xpForLevel } = await import(xpModule);
const { RANK_LADDER } = await import(ranksModule);
const { buildXpMilestones, earnedRankCard } = await import(asModule("../lib/xpMilestones.ts", { "./xp": xpModule, "./ranks": ranksModule }));

test("rank reward preview uses the existing rank ladder and level XP thresholds", () => {
  const view = buildXpMilestones(1500, 5);
  assert.deepEqual(view.milestones.map(({ rank, level, threshold }) => [rank, level, threshold]),
    RANK_LADDER.map(({ name, minLevel }) => [name, minLevel, xpForLevel(minLevel)]));
  assert.equal(view.current.rank, "Rookie");
  assert.deepEqual(view.next, { rank: "Fighter", level: 6, threshold: 2000, state: "next" });
  assert.deepEqual(view.progress, { remaining: 500, percent: 75 });
});

test("exact threshold promotes the displayed next milestone; never rounds a locked rank up to 100%", () => {
  assert.deepEqual(buildXpMilestones(1999, 5).progress, { remaining: 1, percent: 99 });
  const exact = buildXpMilestones(2000, 6);
  assert.equal(exact.current.rank, "Fighter");
  assert.equal(exact.next.rank, "Warrior");
  assert.equal(exact.milestones[0].state, "reached");
  assert.deepEqual(exact.progress, { remaining: 4500, percent: 0 });
});

test("missing or inconsistent XP and level never produce a fabricated estimate", () => {
  for (const points of ["1500", null, undefined, -1, 1500.5, Infinity, Number.MAX_SAFE_INTEGER + 1, 2000, 1399]) {
    const view = buildXpMilestones(points, 5);
    assert.equal(view.current.rank, "Rookie");
    assert.equal(view.progress, null);
  }
  for (const invalid of ["5", null, undefined, -1, 5.5, Infinity]) {
    const view = buildXpMilestones(1500, invalid);
    assert.equal(view.current, null);
    assert.equal(view.next, null);
    assert.equal(view.progress, null);
    assert.ok(view.milestones.every(entry => entry.state === "unknown"));
  }
});

test("Immortal shows the final rank without a next reward and produces no XP writes", () => {
  const view = buildXpMilestones(xpForLevel(100), 100);
  assert.equal(view.current.rank, "Immortal");
  assert.equal(view.highestRank, true);
  assert.equal(view.next, null);
  assert.equal(view.progress, null);
  assert.equal(view.milestones.filter(entry => entry.state === "reached").length, 7);
});


test("digital rank cards only unlock for reached ranks and contain no account or XP data", () => {
  const view=buildXpMilestones(2000,6);
  assert.equal(earnedRankCard(view.next),null);
  assert.equal(earnedRankCard(null),null);
  assert.equal(earnedRankCard({...view.current,rank:"<script>"}),null);
  assert.equal(earnedRankCard(view.milestones[0]).file,"bodyquest-rang-rookie.svg");
  const card=earnedRankCard(view.current);
  assert.equal(card.file,"bodyquest-rang-fighter.svg");
  const source=decodeURIComponent(card.url.split(",")[1]);
  assert.match(source,/<svg .*width="900"/);
  assert.match(source,/<title>BodyQuest Rangkarte: Fighter<\/title>/);
  assert.doesNotMatch(source,/>2000<|account|script|fetch|<image|href=/i);
});
