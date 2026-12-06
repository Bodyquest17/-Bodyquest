import test from "node:test";
import assert from "node:assert/strict";
import { findBasicFoods, basicFoods, foodCategories, parseFoodProducts } from "../lib/healthFoodCatalog.mjs";

test("preserves the original 42 named entries and adds categorized foods without duplicates", () => {
  assert.ok(basicFoods.length >= 134);
  const names = new Set(basicFoods.map(food=>food.name));
  assert.equal(names.size,basicFoods.length);
  for (const name of ["Lachs, roh", "Thunfisch im eigenen Saft", "Toastbrot", "Gouda", "Skyr natur"]) {
    assert.ok(names.has(name), name);
  }
  for (const group of Object.keys(foodCategories)) assert.ok(findBasicFoods(group,"").length>0,group);
});
test("local search filters across a category and handles German alternate spellings", () => {
  assert.equal(findBasicFoods("meat","haehnchen")[0].name,"Hähnchenbrust, gegart");
  assert.equal(findBasicFoods("all","hahnchen")[0].name,"Hähnchenbrust, gegart");
  assert.ok(findBasicFoods("legumes","bohnen").every(x=>x.category==="legumes"));
  assert.deepEqual(findBasicFoods("veg","Hähnchen"),[]);
  assert.equal(findBasicFoods("grain","reis gekocht")[0].name,"Reis, gekocht");
});
test("common sandwich and fish terms find relevant foods with editable portion estimates", () => {
  for (const [category,query,name,portionGrams] of [
    ["fish","Raeucherlachs","Lachs, geräuchert",40],
    ["fish","Lachs gebraten","Lachs, gegart",125],
    ["grain","Vollkorn Toast","Vollkorntoast",25],
    ["grain","Sandwichtoast","Buttertoast",25],
    ["dairy","Frisch Käse","Frischkäse natur",15],
    ["dairy","Scheibenkäse","Gouda in Scheiben",20],
  ]) assert.equal(findBasicFoods(category,query).find(item=>item.name===name)?.portionGrams,portionGrams);
  assert.deepEqual(findBasicFoods("veg","Räucherlachs"),[]);
  assert.ok(findBasicFoods("fish","").length>=10);
  for (const food of basicFoods) {
    for (const key of ["protein","carbs","fat"]) assert.ok(food[key]>=0 && food[key]<=100,food.name);
    if (food.portionGrams !== undefined) assert.ok(food.portionGrams>0 && food.portionGrams <= 500,food.name);
  }
});
test("everyday prepared meals and cooking variants are independently discoverable", () => {
  for (const [category,query,name,portionGrams,kcal] of [
    ["grain","kartoffelbrei","Kartoffelpüree mit Milch",200,88],
    ["grain","ofen pommes","Ofenpommes",150,167],
    ["grain","frittierte pommes","Pommes frites",150,239],
    ["other","chili con carne","Chili con Carne, mit Rinderhack",300,158],
    ["other","spinAtMaultaschen","Maultaschen mit Spinat, gegart",200,96],
    ["other","Hackfleischlasagne","Lasagne Bolognese",280,197],
    ["other","tuerkische pizza ungefuellt","Lahmacun, ohne Füllung",160,218],
    ["veg","Dosenmais","Mais aus der Dose, abgetropft",80,79],
    ["legumes","Kichererbsenbaellchen","Falafel, frittiert",30,193],
    ["fat","Sesampaste","Tahin",15,595],
  ]) {
    const food = findBasicFoods(category,query).find(item=>item.name===name);
    assert.ok(food, query);
    assert.deepEqual([food.portionGrams,food.kcal],[portionGrams,kcal],query);
  }
  assert.deepEqual(findBasicFoods("veg","Chili con Carne"),[]);
  assert.equal(findBasicFoods("all","Linsensuppe")[0]?.name,"Linsensuppe mit Gemüse");
});
test("packaged foods require four real values and may contain a genuine zero", () => {
  const full={product_name:"Fixture 1",brands:"Fixture",nutriments:{"energy-kcal_100g":0,proteins_100g:0,carbohydrates_100g:"0",fat_100g:0}};
  const missing={product_name:"Fixture 2",nutriments:{"energy-kcal_100g":50,carbohydrates_100g:5,fat_100g:0}};
  assert.deepEqual(parseFoodProducts([full,missing,full]),[{name:"Fixture 1 · Fixture",kcal:0,protein:0,carbs:0,fat:0}]);
});

test("Sucuk variants have traceable distinct manufacturer macros", () => {
  const found = findBasicFoods("all", "sucuk");
  assert.equal(found.filter(food => food.source?.kind === "label").length, 3);
  assert.equal(findBasicFoods("meat", "egetuerk sirma")[0].source.href, "https://www.egetuerk.de/produkt/sirma-parmak-sucuk/");
  assert.deepEqual([findBasicFoods("meat", "sucuk egemen")[0].carbs, findBasicFoods("meat", "egetat sucuk")[0].carbs], [3.8, 1]);
});

test("official reference rows cover every category, cite BLS codes and separate cooking states", () => {
  const sources = basicFoods.filter(food => food.source?.kind === "reference");
  assert.ok(sources.length >= 650);
  assert.equal(new Set(sources.map(food => food.source.code)).size, sources.length);
  assert.ok(sources.every(food => /^[A-Z][A-Z0-9]{6}$/.test(food.source.code)
    && food.source.href === "https://blsdb.de/download"
    && [food.kcal, food.protein, food.carbs, food.fat].every(Number.isFinite)));
  for (const group of Object.keys(foodCategories).filter(group => group !== "all")) {
    assert.ok(sources.filter(food => food.category === group).length >= 15, group);
  }
  assert.equal(findBasicFoods("grain", "bulgur roh")[0].kcal, 353);
  assert.equal(findBasicFoods("grain", "bulgur gekocht")[0].kcal, 152);
  assert.equal(findBasicFoods("meat", "sujuk")[0].source.kind, "label");
});

test("everyday plant drinks and Ayran are distinct beverages with sourced values", () => {
  for (const [query, code, kcal] of [
    ["Haferdrink", "C660000", 29], ["Hafermilch", "C660000", 29],
    ["Mandelmilch", "H800000", 24], ["Reismilch", "C650000", 59],
    ["Sojamilch", "H841100", 30], ["Ayran", "M2S8300", 39],
    ["Hafermilch gesuesst", "C660300", 41], ["Sojamilch gesüßt", "H842400", 58],
  ]) {
    const row = findBasicFoods("all", query)[0];
    assert.deepEqual([row.category, row.source.code, row.kcal], ["drink", code, kcal], query);
    assert.deepEqual(findBasicFoods("grain", query), []);
  }
  assert.equal(findBasicFoods("drink", "Hafermilch Calcium")[0].source.code, "C660200");
  assert.equal(findBasicFoods("drink", "Sojamilch gesüßt")[0].carbs, 5.69);
  assert.ok(findBasicFoods("drink", "Haferdrink").some(row => /Kaffee/.test(row.name)));
});

test("the expanded BLS reference includes 7,000 distinct records and keeps optional nutrient data",()=>{
  const references=basicFoods.filter(food=>food.source?.kind==="reference");
  assert.ok(references.length>=7000);
  const tofu=findBasicFoods("legumes","Seidentofu")[0];
  assert.equal(tofu.source.code,"H861100");
  assert.equal(tofu.details.length,9);
  assert.ok(tofu.details.some(n=>typeof n==="number"&&n>0));
  assert.ok(references.some(food=>food.details.some(value=>value===null)));
  assert.ok(references.every(food=>food.details.every(value=>value===null||Number.isFinite(value)&&value>=0)));
  const prepared=findBasicFoods("dish","curry");
  assert.ok(prepared.length>=2);
  assert.ok(new Set(prepared.map(food=>food.kcal)).size>=2);
});
