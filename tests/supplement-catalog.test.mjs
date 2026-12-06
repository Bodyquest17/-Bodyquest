import {test} from "node:test";
import assert from "node:assert/strict";
import {catalogSupplementName,catalogSupplementNutrition,searchSupplements,supplementCatalog,supplementCatalogDate} from "../lib/supplement-catalog.mjs";
import {parseSupplements,netNutrition} from "../lib/health-macros.mjs";

test("verified catalogue covers ten brands with distinct labels, traceable sources, and the full ESN flavour roster",()=>{
  assert.equal(new Set(supplementCatalog.map(row=>row.brand)).size,10);
  assert.equal(new Set(supplementCatalog.map(row=>row.id)).size,supplementCatalog.length);
  assert.match(supplementCatalogDate,/^\d{4}-\d{2}-\d{2}$/);
  for(const row of supplementCatalog){
    assert.ok(catalogSupplementName(row).length<=100,row.id);
    assert.ok(row.per100||row.active||row.family==="esn-isoclear",row.id);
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
