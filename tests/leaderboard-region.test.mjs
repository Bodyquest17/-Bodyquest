import {test} from "node:test";
import assert from "node:assert/strict";
import {GERMAN_REGIONS,leaderboardRegionEnabled,normalizeLeaderboardRegion,parseOwnerLeaderboardRegion,parsePublicLeaderboardRegion} from "../lib/leaderboardRegion.mjs";

test("the optional region feature is exclusively enabled by the explicit deployment switch",()=>{
  assert.equal(leaderboardRegionEnabled("1"),true);
  for(const off of [null,undefined,false,true,0,1,"","yes","true","0"," 1"]) assert.equal(leaderboardRegionEnabled(off),false);
});
test("only the exact 16 German federal codes are accepted; no freeform location",()=>{
  assert.equal(new Set(Object.values(GERMAN_REGIONS)).size,16);
  assert.deepEqual(Object.keys(GERMAN_REGIONS).sort(),["BB","BE","BW","BY","HB","HE","HH","MV","NI","NW","RP","SH","SL","SN","ST","TH"]);
  for(const code of Object.keys(GERMAN_REGIONS)) assert.equal(normalizeLeaderboardRegion(code),code);
  for(const invalid of ["Essen","DE-NW","45127","NW ","nrw","address","__proto__","constructor",null,{},[],1]) assert.equal(normalizeLeaderboardRegion(invalid),null);
});
test("owner state is private by default and rejects malformed/empty settings",()=>{
  assert.deepEqual(parseOwnerLeaderboardRegion([{region_code:"NW",share_region:true}]),{region:"NW",shared:true});
  assert.deepEqual(parseOwnerLeaderboardRegion([{region_code:"NW",share_region:"true"}]),{region:"NW",shared:false});
  for(const invalid of [null,[],[{}],[{region_code:"invalid",share_region:true}],[{},{}]])
    assert.deepEqual(parseOwnerLeaderboardRegion(invalid),{region:null,shared:false});
});
test("public result must be exactly one row with the single allowed region field",()=>{
  assert.equal(parsePublicLeaderboardRegion([{region_code:"NW"}]),"Nordrhein-Westfalen");
  for(const invalid of [null,[],[{}],[{region_code:"Essen"}],[{region_code:"NW"},{region_code:"BB"}],[{region_code:"NW",share_region:true}],[{region_code:"NW",private_location:"ignored"}]])
    assert.equal(parsePublicLeaderboardRegion(invalid),null);
});
