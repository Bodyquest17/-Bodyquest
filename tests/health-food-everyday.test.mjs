import test from "node:test";
import assert from "node:assert/strict";
import { findBasicFoods, foodCatalogCount, readFoodFavorites } from "../lib/healthFoodCatalog.mjs";
import { computeHealthPortion } from "../lib/healthPortion.mjs";

test("colloquial names resolve to the already-existing official reference foods",()=>{
  for (const [category,query,code] of [
    ["grain","Dinkelflocken","C236100"],
    ["grain","Gerstenflocken trocken","C143000"],
    ["grain","Gerstenflocken gekocht","C143032"],
    ["dish","Zaziki","X476512"],
    ["veg","Moehren roh","G620100"],
    ["veg","Möhren gekocht","G620132"],
    ["dish","Pellkartoffeln gekocht","X6A1010"],
    ["dish","Porridge Milch ohne Zucker","X9A2100"],
    ["dish","Haferbrei mit Wasser ungesüßt","X9A2120"],
    ["legumes","Sojajoghurt ungesüßt","H844000"],
    ["meat","Putenbrust aus der Pfanne","V486182"],
  ]) assert.equal(findBasicFoods(category,query)[0]?.source?.code,code,query);
  assert.equal(findBasicFoods("dairy","Magerquark natur")[0]?.name,"Magerquark");
  assert.deepEqual(readFoodFavorites('["Magerquark","Dinkel Flocken","Gerste Flocken, gekocht"]'),["Magerquark","Dinkel Flocken","Gerste Flocken, gekocht"]);
  assert.deepEqual(findBasicFoods("meat","Gerstenflocken"), []);
});

test("specific label variants use verified values and dry/ready-to-use are distinct",()=>{
  assert.ok(foodCatalogCount>=7169);
  for(const [category,query,expected,host] of [
    ["dairy","Proteinpudding Vanille",[76,10,5.5,1.5,200],"www.ehrmann.de"],
    ["legumes","Proteinpudding Schoko vegan",[75,10,2.5,2.5,200],"www.ehrmann.de"],
    ["dairy","Skyr Vanille",[43,8.1,4,0.1,150],"www.ehrmann.de"],
    ["grain","Linsennudeln",[334,26,50,1.7,75],"www.dm.de"],
    ["grain","Kichererbsenpasta",[357,22,51,5.5,75],"www.dm.de"],
    ["grain","Dinkelpasta Vollkorn",[344,13,62,2.4,75],"www.dm.de"],
    ["legumes","schwarze Bohnen Dose",[122,7.9,17,0.7,120],"davert.de"],
    ["legumes","schwarze Bohnen trocken",[306,22,39,2.6,65],"www.davert.de"],
  ]) {
    const row=findBasicFoods(category,query)[0];
    assert.deepEqual([row.kcal,row.protein,row.carbs,row.fat,row.portionGrams],expected,query);
    assert.equal(row.source.kind,"label");
    assert.equal(new URL(row.source.href).hostname,host);
  }
  assert.equal(findBasicFoods("grain","Linsennudeln gekocht").length,0,"do not silently offer dry label for a cooked query");
  const food=findBasicFoods("all","Vanille Proteinpudding")[0];
  assert.deepEqual(computeHealthPortion(food,"200"),{grams:200,kcal:152,protein:20,carbs:11,fat:3});
});
