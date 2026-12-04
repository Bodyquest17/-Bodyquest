import test from "node:test";
import assert from "node:assert/strict";
import {historyDayLabel, isQuestHistoryDay, questHistoryIndex, questMonthCells, summarizeHistoryDay} from "../lib/questHistoryCalendar.mjs";

test("calendar aligns weekdays, supports leap day, and never spills into another month", () => {
  const feb = questMonthCells("2024-02");
  assert.deepEqual(feb.slice(0,5),[null,null,null,"2024-02-01","2024-02-02"]);
  assert.equal(feb.filter(Boolean).length,29);
  assert.equal(feb.filter(Boolean).at(-1),"2024-02-29");
  assert.equal(questMonthCells("2026-02").filter(Boolean).length,28);
  assert.equal(questMonthCells("2026-12").filter(Boolean).length,31);
  assert.equal(questMonthCells("2026-13").length,0);
  assert.match(historyDayLabel("2026-11-30"),/Montag, 30\. November 2026/);
  assert.equal(isQuestHistoryDay("2026-02-30"),false);
});

test("groups only valid loaded dates with newest dates selected for each available month", () => {
  const input = ["2026-11-02","2026-11-30","2026-12-01","2026-11-30","2026-02-30"].map(mission_date=>({mission_date}));
  const index = questHistoryIndex(input);
  assert.deepEqual(index.months,[["2026-12","2026-12-01"],["2026-11","2026-11-30"]]);
  assert.equal(index.byDate.get("2026-11-30").length,2);
  assert.equal(index.days.length,3);
  assert.deepEqual(questHistoryIndex([]).months,[]);
});

test("only completed missions contribute to the displayed XP", () => {
  assert.deepEqual(summarizeHistoryDay([
    {status:"approved",xp:30},{status:"done",xp:10},{status:"pending",xp:80},
    {status:"rejected",xp:50},{status:"open",xp:20},
  ]), {done:2,pending:1,rejected:1,open:1,xp:40});
});
