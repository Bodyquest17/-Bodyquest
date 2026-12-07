import {test} from "node:test";
import assert from "node:assert/strict";
import {bands,rank,simulate,threshold} from "../public/rangvorschau/ladder.mjs";

test("the seven specified ranks cover all 100 levels without overlaps",()=>{
  assert.deepEqual(bands.map(b=>[b.name,b.from,b.to]),[
    ["Recruit",1,5],["Athlete",6,10],["Warrior",11,20],["Elite",21,35],
    ["Champion",36,50],["Legend",51,75],["Immortal",76,100],
  ]);
  for(let n=1;n<=100;n++){
    assert.equal(bands.filter(b=>n>=b.from&&n<=b.to).length,1);
    assert.ok(rank(n));
  }
  assert.equal(rank(0),null);
  assert.equal(rank(101),null);
});
test("thresholds advance exactly at each integer boundary with no rounded completion",()=>{
  for(let n=2;n<=100;n++){
    const xp=threshold(n);
    assert.equal(simulate(xp-1).level,n-1);
    assert.equal(simulate(xp-1).percent,99);
    assert.equal(simulate(xp-1).remaining,1);
    assert.equal(simulate(xp).level,n);
  }
});
test("each named rank starts at the stated level with a distinct prior rank",()=>{
  for(const b of bands){
    const xp=threshold(b.from);
    const before=simulate(xp-1), at=simulate(xp);
    assert.equal(at.rank,b.name);
    if(b.from>1)assert.notEqual(before.rank,b.name);
    assert.equal(simulate(threshold(b.to)).rank,b.name);
  }
});
test("existing low-level display curve stays unchanged in the simulation",()=>{
  assert.deepEqual(Array.from({length:7},(_,i)=>threshold(i+1)),[0,200,500,900,1400,2000,2700]);
  assert.equal(simulate(1999).rank,"Recruit");
  assert.equal(simulate(2000).rank,"Athlete");
});
test("cap is a preview and exposes no fictional level 101",()=>{
  for(const xp of [threshold(100),threshold(100)+1,Number.MAX_SAFE_INTEGER]){
    const r=simulate(xp);
    assert.equal(r.level,100);assert.equal(r.rank,"Immortal");assert.equal(r.nextRank,null);
    assert.equal(r.percent,100);assert.equal(r.remaining,0);assert.equal(r.aboveCap,xp-threshold(100));
  }
});
test("reject non-numbers, rounding, overflow and negative example XP",()=>{
  for(const n of ["2000",null,undefined,NaN,Infinity,-1,1.25,Number.MAX_SAFE_INTEGER+1])assert.equal(simulate(n),null);
  assert.equal(threshold(1.5),null);
});
