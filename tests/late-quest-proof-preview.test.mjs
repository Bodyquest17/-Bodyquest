import {test} from "node:test";
import assert from "node:assert/strict";
import {createQuestProofPreview,localQuestDate,shiftQuestDay} from "../docs/quest-nachreichen-preview/model.mjs";

const proof={missionId:"a-dec06-cardio",day:"2026-12-06",evidence:"fixture-photo",attested:true};
test("quest day follows stored local time around midnight and DST",()=>{
  assert.equal(localQuestDate("2026-12-06T23:15Z","Europe/Berlin"),"2026-12-07");
  assert.equal(localQuestDate("2026-12-06T23:15Z","America/New_York"),"2026-12-06");
  assert.equal(localQuestDate("2026-03-29T22:15Z","Europe/Berlin"),"2026-03-30");
  assert.equal(shiftQuestDay("2026-12-01",-1),"2026-11-30");
  assert.equal(shiftQuestDay("2026-02-31",0),null);
});
test("only previously assigned own missions appear; no unknown, current or future submissions",()=>{
  const m=createQuestProofPreview();
  assert.equal(m.days("athlete-a","2026-12-06").length,2);
  assert.deepEqual(m.days("athlete-b","2026-12-06").map(x=>x.id),["b-dec06"]);
  for(const d of ["2026-12-04","2026-12-07","2026-12-08","2026-12-32"])
    assert.deepEqual(m.days("athlete-a",d),[]);
  assert.deepEqual(m.days("reviewer","2026-12-06"),[]);
  for(const [actor,p] of [["athlete-b",proof],["unknown",proof],["athlete-a",{...proof,day:"2026-12-05"}],
    ["athlete-a",{...proof,missionId:"unassigned"}],["athlete-a",{...proof,day:"2026-12-07",missionId:"a-today"}],
    ["athlete-a",{...proof,day:"2026-12-08",missionId:"a-future"}]])
    assert.deepEqual(m.submit(actor,p),{ok:false,code:"not-available"});
});
test("private submission and decision have independent trusted times and no XP",()=>{
  let t="2026-12-07T08:15:00Z";
  const m=createQuestProofPreview({clock:()=>t});
  assert.equal(m.submit("athlete-a",proof).code,"submitted");
  assert.deepEqual(m.reviewQueue("athlete-a"),[]);
  assert.deepEqual(m.reviewQueue("athlete-b"),[]);
  const pending=m.reviewQueue("reviewer")[0];
  assert.equal(pending.day,"2026-12-06");
  assert.equal(pending.submittedAt,"2026-12-07T08:15:00.000Z");
  assert.equal(pending.reviewedAt,null);
  t="2026-12-08T10:00:00Z";
  assert.equal(m.decide("reviewer",{missionId:proof.missionId,decision:"approved"}).code,"approved");
  const approved=m.days("athlete-a","2026-12-06")[0];
  assert.equal(approved.reviewedAt,"2026-12-08T10:00:00.000Z");
  assert.equal(approved.day,"2026-12-06");
  assert.equal(Object.hasOwn(approved,"xp"),false);
  assert.equal(m.days("athlete-b","2026-12-06")[0].status,"open");
});
test("missing proof, no confirmation or duplicate does not create another submission",()=>{
  const m=createQuestProofPreview();
  assert.equal(m.submit("athlete-a",{...proof,evidence:"real-file"}).code,"confirm-evidence");
  assert.equal(m.submit("athlete-a",{...proof,attested:false}).code,"confirm-evidence");
  assert.equal(m.submit("athlete-a",{...proof,missionId:"a-dec06-accepted"}).code,"already-submitted");
  assert.equal(m.reviewQueue("reviewer").length,0);
  assert.equal(m.submit("athlete-a",proof).ok,true);
  assert.equal(m.submit("athlete-a",proof).code,"already-submitted");
  assert.equal(m.reviewQueue("reviewer").length,1);
});
test("only reviewer can decide; rejection reason stays on original own assignment",()=>{
  let t="2026-12-07T08:15:00Z";
  const m=createQuestProofPreview({clock:()=>t});
  m.submit("athlete-a",proof);
  const review={missionId:proof.missionId,decision:"rejected"};
  assert.equal(m.decide("athlete-a",{...review,reason:"date-unconfirmed"}).code,"not-available");
  assert.equal(m.decide("reviewer",review).code,"review-reason");
  t="2026-12-07T08:14:00Z";
  assert.equal(m.decide("reviewer",{...review,reason:"date-unconfirmed"}).code,"not-available");
  t="2026-12-07T08:16:00Z";
  assert.equal(m.decide("reviewer",{...review,reason:"date-unconfirmed"}).code,"rejected");
  assert.equal(m.days("athlete-a",proof.day)[0].reason,"date-unconfirmed");
  assert.equal(m.days("athlete-b",proof.day)[0].reason,null);
  assert.equal(m.decide("reviewer",{missionId:proof.missionId,decision:"approved"}).code,"not-available");
});
