import test from "node:test";
import assert from "node:assert/strict";
import expansion from "../lib/supplement-micro-expanded-data.json" with {type:"json"};
import originalMicros from "../lib/supplement-micro-catalog-data.json" with {type:"json"};
import original from "../lib/supplement-catalog-data.json" with {type:"json"};
import {micronutrients,scaleMicroAmounts} from "../lib/supplement-micros.mjs";

test("expanded German labels are unique, link to makers and use supported reference units", () => {
  assert.ok(expansion.length>=90);
  assert.ok(new Set(expansion.map(row=>row.brand)).size>=4);
  const knownIds = new Set([...original.variants,...originalMicros].map(row=>row.id));
  const sources = new Set();
  const makers = {Doppelherz:"www.doppelherz.de",Centrum:"www.centrum-online.de",ESN:"www.esn.com",Mivolis:"www.dm.de"};
  for(const row of expansion){
    const source = new URL(row.source);
    assert.equal(source.protocol,"https:");
    assert.equal(source.hostname,makers[row.brand],row.id);
    assert.match(source.pathname,/^\/(?:produkte\/|products\/|p\/d\/)/);
    assert.ok(!knownIds.has(row.id),`duplicate ID: ${row.id}`);
    assert.ok(!sources.has(row.source),`duplicate source: ${row.source}`);
    assert.ok([row.brand,row.product,row.flavor].join(" · ").length<=100,row.id);
    knownIds.add(row.id);
    sources.add(row.source);
    assert.equal(row.kind,"micronutrients");
    assert.equal(row.per100,null,"these label tables do not establish macros");
    assert.ok(["tablet","capsule","sachet","bottle","drop","ml"].includes(row.dose.unit),row.id);
    assert.ok(Number.isInteger(row.dose.count)&&row.dose.count>=1&&row.dose.count<=50,row.id);
    assert.ok(Object.keys(row.dose.values).length>0,row.id);
    for(const [key,value] of Object.entries(row.dose.values)){
      assert.ok(Object.hasOwn(micronutrients,key),key);
      assert.ok(Number.isFinite(value)&&value>0,`${row.id}:${key}`);
    }
  }
});

test("representative labelled capsule, sachet, tablet and liquid bases scale without inferring nutrients", () => {
  const dose=id=>expansion.find(row=>row.id===id).dose;
  const fish=dose("esn-omega-3-fischoel");
  assert.deepEqual(fish,{unit:"capsule",count:3,values:{omega3:2250,epa:1200,dha:900}});
  assert.deepEqual(scaleMicroAmounts(fish.values,1/fish.count),{omega3:750,epa:400,dha:300});
  const liquid=dose("dou-system-omega-3-vegan-liquid-2000");
  assert.equal(liquid.unit,"ml");
  assert.equal(liquid.count,5);
  assert.deepEqual(scaleMicroAmounts(liquid.values,2.5/liquid.count),{d:12.5,omega3:500,epa:4,dha:496});
  assert.equal(dose("esn-daily-drip-boost-lemon").values.sodium,650);
  assert.equal(dose("centrum-von-a-bis-zink").values.b12,2.5);
  assert.deepEqual(dose("mivolis-3142667"),{unit:"tablet",count:1,values:{selenium:55}});
});
