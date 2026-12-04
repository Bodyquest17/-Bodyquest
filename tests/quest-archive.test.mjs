import test from "node:test";
import assert from "node:assert/strict";
import {archivePage, buildOlderQuestFilter, mergeQuestArchive} from "../lib/questArchive.mjs";

const row = (n, date="2026-12-01") => ({id:`1f11bb25-e017-4582-8d90-${String(n).padStart(12,"0")}`,mission_date:date});
test("fetches one extra to detect older records and uses date plus id to keep every same-day mission", () => {
  const rows = Array.from({length:61},(_,i)=>row(80-i));
  const result = archivePage(rows);
  assert.equal(result.page.length,60);
  assert.equal(result.cursor,`mission_date.lt.2026-12-01,and(mission_date.eq.2026-12-01,id.lt.${row(21).id})`);
  assert.equal(archivePage(rows.slice(0,60)).cursor,null);
  assert.deepEqual(archivePage([]),{page:[],cursor:null});
});
test("rejects malformed or injectable cursor values and avoids duplicate mission ids", () => {
  assert.equal(buildOlderQuestFilter(row(1,"2026-02-30")),null);
  assert.equal(buildOlderQuestFilter({...row(1),id:"2),title.eq.wrong"}),null);
  assert.equal(buildOlderQuestFilter(undefined),null);
  assert.throws(()=>archivePage(Array.from({length:61},()=>({id:"not-a-uuid",mission_date:"2026-12-01"}))));
  assert.deepEqual(mergeQuestArchive([row(3)],[row(3),row(2),row(2),row(1)]),[row(3),row(2),row(1)]);
});
