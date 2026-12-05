import test from "node:test";
import assert from "node:assert/strict";
import { normalizeQuest28, quest28StorageKey, quest28View, recordQuest28, startQuest28 } from "../lib/quest28.mjs";

test("calendar dates stay aligned across Berlin's DST switch and end after day 28", () => {
  const plan = startQuest28("2026-03-26");
  assert.deepEqual(quest28View(plan,"2026-03-26"), { index:0,week:0,ended:false,completed:0 });
  assert.equal(quest28View(plan,"2026-03-29").index,3);
  assert.equal(quest28View(plan,"2026-04-02").week,1);
  assert.equal(quest28View(plan,"2026-04-22").index,27);
  assert.deepEqual(quest28View(plan,"2026-04-23"),{ index:null,week:3,ended:true,completed:0 });
});

test("one check-in per day; edits and undo neither duplicate nor change other dates", () => {
  const start = startQuest28("2026-12-01");
  const next = recordQuest28(start,"2026-12-01","rest");
  const changed = recordQuest28(next,"2026-12-01","preparation");
  const later = recordQuest28(changed,"2026-12-05","movement");
  assert.equal(quest28View(later,"2026-12-05").completed,2);
  assert.equal(quest28View(later,"2026-12-04").completed,1);
  assert.equal(later.entries[0],"preparation");
  assert.equal(recordQuest28(later,"2026-12-05",null).entries[0],"preparation");
  assert.equal(quest28View(recordQuest28(later,"2026-12-05",null),"2026-12-05").completed,1);
  assert.equal(start.entries[0],null);
});

test("invalid saved state, calendar dates and values are safely discarded", () => {
  assert.equal(startQuest28("2026-02-29"),null);
  assert.equal(normalizeQuest28({version:2,start:"2026-02-20"}),null);
  const a = normalizeQuest28({version:1,start:"2026-02-20",entries:["rest","__proto__",{},...Array(30).fill("movement")]});
  assert.equal(a.entries.length,28);
  assert.deepEqual(a.entries.slice(0,4),["rest",null,null,"movement"]);
  assert.equal(recordQuest28(a,"2026-02-19","rest"),a);
  assert.equal(recordQuest28(a,"2026-03-20","rest"),a);
  assert.equal(recordQuest28(a,"2026-02-21","toString"),a);
  assert.notEqual(quest28StorageKey("user:1"),quest28StorageKey("user%3A1"));
});
