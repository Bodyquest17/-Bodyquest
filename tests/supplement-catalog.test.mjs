import {test} from "node:test";
import assert from "node:assert/strict";
import {catalogSupplementName,catalogSupplementNutrition,searchSupplements,supplementCatalog,supplementCatalogDate} from "../lib/supplement-catalog.mjs";
import {parseSupplements,netNutrition} from "../lib/health-macros.mjs";

test("verified catalogue covers at least twelve brands with distinct labels, traceable sources, and the full ESN flavour roster",()=>{
  assert.ok(new Set(supplementCatalog.map(row=>row.brand)).size>=12);
  assert.equal(new Set(supplementCatalog.map(row=>row.id)).size,supplementCatalog.length);
  assert.match(supplementCatalogDate,/^\d{4}-\d{2}-\d{2}$/);
  for(const row of supplementCatalog){
    assert.ok(catalogSupplementName(row).length<=100,row.id);
    assert.ok(row.per100||row.active||row.dose||row.family==="esn-isoclear",row.id);
    assert.equal(new URL(row.source).protocol,"https:");
    if(row.per100)for(const n of Object.values(row.per100))assert.ok(Number.isFinite(n)&&n>=0,row.id);
  }
  const [g]=searchSupplements("easn iso clear");
  assert.equal(g.variants.length,41);
  assert.equal(g.variants.filter(row=>!row.per100).length,3);
  assert.equal(searchSupplements("isoclear fresh cherry")[0].matches.length,2);
  assert.equal(searchSupplements("kreatin").length,3);
  assert.equal(searchSupplements("Kréatïn").length,3);
  assert.deepEqual(searchSupplements(""),[]);
  assert.deepEqual(searchSupplements("kein-produkt-mit-diesem-namen"),[]);
});
test("powder amount conversions, scoop validation and variant-specific labels",()=>{
  const [iso]=searchSupplements("isoclear");
  const cherry=iso.variants.find(v=>v.flavor==="Fresh Cherry");
  const less=iso.variants.find(v=>v.flavor==="Fresh Cherry less sweet");
  const expected={grams:30,macros:{kcal:104.1,protein:23.7,carbs:1.32,fat:0.09},active:undefined,upper:[],unknown:false};
  assert.deepEqual(catalogSupplementNutrition(cherry,"grams","30",""),expected);
  assert.deepEqual(catalogSupplementNutrition(cherry,"scoops","1,5","20"),expected);
  assert.equal(catalogSupplementNutrition(less,"scoops","1","30").macros.protein,24.3);
  assert.equal(catalogSupplementNutrition(less,"scoops","1","30").macros.fat,0.15);
  assert.deepEqual(catalogSupplementNutrition(less,"scoops","1","30").upper,["fat"]);
  assert.equal(catalogSupplementNutrition(cherry,"scoops","1",""),null);
  assert.equal(catalogSupplementNutrition(cherry,"scoops","1","0"),null);
  assert.equal(catalogSupplementNutrition(cherry,"scoops","100","500"),null);
  const missing=iso.variants.find(v=>v.flavor==="Mojito");
  assert.equal(catalogSupplementNutrition(missing,"grams","30",""),null);
});
test("creatine logs active mass separately; missing macros stay undeclared and don't add protein",()=>{
  const row=searchSupplements("esn creatine")[0].variants[0];
  const preview=catalogSupplementNutrition(row,"grams","3,5","");
  assert.equal(preview.active,3);
  assert.equal(preview.unknown,true);
  const [entry]=parseSupplements([{id:"crea-1",name:catalogSupplementName(row),amount:preview.grams,mode:"grams",creatineGrams:preview.active,macroUnknown:true,...preview.macros}]);
  assert.equal(entry.creatineGrams,3);
  assert.equal(entry.macroUnknown,true);
  assert.deepEqual(netNutrition([],[entry]),{kcal:0,protein:0,carbs:0,fat:0});
  assert.equal(parseSupplements([{...entry,creatineGrams:8}])[0].creatineGrams,undefined);
});

test("standard supplements are searchable by label nutrients and explicit product forms",async()=>{
  const {catalogSupplementDose}=await import("../lib/supplement-catalog.mjs");
  const {totalSupplementMicros,parseManualMicros,scaleMicroAmounts}=await import("../lib/supplement-micros.mjs");
  assert.equal(supplementCatalog.filter(row=>row.dose).length,133);
  assert.match(searchSupplements("Doppelherz elektrolyte")[0].title,/Recharge/);
  const a=searchSupplements("esn magnesiumbisglycinat")[0].matches[0];
  const b=searchSupplements("mivolis a z komplett").flatMap(g=>g.matches).find(x=>x.id==="mivolis-az");
  assert.equal(catalogSupplementDose(a,"1").micros.magnesium,97);
  const vitamin=catalogSupplementDose(b,"0,5").micros;
  const half={id:"half",name:"A-Z",amount:0.5,mode:"portions",portionUnit:"tablet",macroUnknown:true,kcal:0,carbs:0,protein:0,fat:0,micros:vitamin};
  const magnesium={...half,id:"mg",micros:{magnesium:97,garbage:10,c:-1}};
  const unknown={...half,id:"unknown",micros:{}};
  const entries=parseSupplements([half,magnesium,unknown]);
  const {totals,withLabel,withoutLabel}=totalSupplementMicros(entries);
  assert.equal(totals.magnesium,147);
  assert.equal(totals.c,40);
  assert.equal(totals.b12,1.25);
  assert.equal(totals.iodine,50);
  assert.equal(totals.garbage,undefined);
  assert.equal(withLabel,2);assert.equal(withoutLabel,1);
  assert.deepEqual(netNutrition([],entries),{kcal:0,carbs:0,protein:0,fat:0});
  assert.deepEqual(parseManualMicros({d:"2,5",iron:"0",selenium:""}),{d:2.5,iron:0});
  assert.deepEqual(scaleMicroAmounts({d:30,c:100},0.25),{d:7.5,c:25});
  assert.equal(parseManualMicros({d:"-2"}),null);
  assert.equal(catalogSupplementDose(a,"0"),null);
  assert.ok(!searchSupplements("Doppelherz K2").flatMap(g=>g.matches).some(x=>x.id==="dou-aktiv-a-z-depot"));
});

test("ESN Athlete Stack separates the declared pack/form and calculates the taken amount",async()=>{
  const {catalogSupplementDose}=await import("../lib/supplement-catalog.mjs");
  const groups=searchSupplements("Athlet Stack ESN");
  assert.equal(groups.flatMap(g=>g.matches).length,6);
  const rows=q=>searchSupplements(q).flatMap(g=>g.matches);
  const men210=rows("athlete stack men 210")[0], men60=rows("athlete stack men 60")[0];
  assert.equal(rows("athlete stack men 210").length,1);
  assert.equal(rows("athlete stack women 210").length,1);
  assert.equal(catalogSupplementDose(men210,"1").micros.magnesium,30);
  assert.equal(catalogSupplementDose(men60,"1").micros.magnesium,30.5);
  assert.notEqual(catalogSupplementDose(men210,"1").micros.a,catalogSupplementDose(men60,"1").micros.a);
  const powder=rows("athlet stack women pulver")[0];
  const half=catalogSupplementDose(powder,"6,5");
  assert.equal(half.unit,"g");
  assert.equal(half.micros.d,10);
  assert.equal(half.micros.magnesium,105);
  assert.equal(half.micros.taurine,500);
  assert.equal(powder.per100,null);
  assert.equal(rows("athlete stack women 210")[0].dose.values.b3,undefined);
});
