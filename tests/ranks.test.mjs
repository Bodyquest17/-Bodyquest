import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/ranks.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
});
const { isRankLevel, rankForLevel } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64"),
);

test("BodyQuest rank names cover every level through all Master boundaries", () => {
  const ranges = [
    ["Rookie", 1, 5],
    ["Fighter", 6, 10],
    ["Warrior", 11, 20],
    ["Elite", 21, 35],
    ["Champion", 36, 50],
    ["Titan", 51, 75],
    ["Legend", 76, 99],
    ["Immortal", 100, 120],
  ];
  for (const [name, first, last] of ranges) {
    for (let level = first; level <= last; level++) {
      assert.equal(rankForLevel(level), name, `level ${level}`);
    }
  }
  assert.equal(rankForLevel(250), "Immortal");
  assert.equal(rankForLevel(Number.MAX_SAFE_INTEGER), "Immortal");
});

test("unknown or invalid stored levels are not assigned a rank", () => {
  for (const invalid of [undefined, null, "", "6", -3, 0, 5.5, 6.01, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, {}, true]) {
    assert.equal(isRankLevel(invalid), false);
    assert.equal(rankForLevel(invalid), null);
  }
  assert.equal(isRankLevel(1), true);
  assert.equal(isRankLevel(100), true);
});
