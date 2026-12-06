import test from "node:test";
import assert from "node:assert/strict";
import {computeDrinkNutrition,drinkStorageKey,parseDrinkEntries,searchDiaryDrinks,parseDrinkVolume} from "../lib/healthDrinks.mjs";
import {netNutrition} from "../lib/health-macros.mjs";

test("verified ml-based labels calculate automatically; generic per-100g references require measured grams",()=>{
  const cola=searchDiaryDrinks("coca cola original")[0];
  assert.equal(cola.basis,"per100ml");
  assert.deepEqual(computeDrinkNutrition(cola.basis,"250","",cola),{kcal:105,protein:0,carbs:26.5,fat:0});
  assert.equal(searchDiaryDrinks("cola zero")[0].kcal,0.2);
  const oat=searchDiaryDrinks("Hafermilch").find(x=>x.source?.code==="C660000");
  assert.equal(oat.basis,"per100g");
  assert.equal(computeDrinkNutrition(oat.basis,"250","",oat),null);
  assert.deepEqual(computeDrinkNutrition(oat.basis,"250","200",oat),{kcal:58,protein:1.48,carbs:8,fat:2.02});
  assert.equal(searchDiaryDrinks("Trinkwasser")[0].basis,"water");
});
test("manual drink labels validate units and explicit zero; volume-only has no implied zero nutrition",()=>{
  assert.equal(computeDrinkNutrition("per100ml","100","",{kcal:"42",protein:"0",carbs:"10,6",fat:""}),null);
  const values=computeDrinkNutrition("per100ml","250,5","",{kcal:"42",protein:"0",carbs:"10,6",fat:"0"});
  assert.deepEqual(values,{kcal:105.21,protein:0,carbs:26.55,fat:0});
  assert.equal(parseDrinkVolume("5001"),null);
  assert.equal(parseDrinkVolume("0"),null);
  assert.equal(parseDrinkVolume("NaN"),null);
  const entries=parseDrinkEntries([{id:"a",ml:200,name:" Eigenes Getränk ",nutrition:values},{id:"b",ml:50,name:"Unbekannt",nutrition:null},{id:"b",ml:45,name:"Duplikat"},{id:"c",ml:0,name:"Ungültig"}]);
  assert.equal(entries.length,2);
  assert.equal(entries[0].name,"Eigenes Getränk");
  assert.equal(entries[1].nutrition,null);
  assert.equal(entries.reduce((sum,row)=>sum+row.ml,0),250);
  assert.deepEqual(netNutrition(entries.flatMap(row=>row.nutrition?[row.nutrition]:[]),[]),{kcal:105.2,protein:0,carbs:26.6,fat:0});
});
test("storage keys isolate account and local diary date",()=>{
  assert.equal(drinkStorageKey("user1","2026-02-29"),null);
  assert.equal(drinkStorageKey("user1","2024-02-29"),"bodyquest-drinks:v1:user1:2024-02-29");
  assert.notEqual(drinkStorageKey("user1","2026-12-01"),drinkStorageKey("user2","2026-12-01"));
  assert.notEqual(drinkStorageKey("user1","2026-12-01"),drinkStorageKey("user1","2026-12-02"));
});

test("official branded lexicon covers Fassbrause, regular and zero drinks without merging formulations",()=>{
  const results=searchDiaryDrinks("Fassbrause");
  assert.ok(results.some(x=>x.brand==="Gaffel"&&x.name.endsWith("Zitrone")));
  assert.ok(results.some(x=>x.brand==="Krombacher"&&x.name.endsWith("Zitrone naturtrüb")));
  assert.ok(results.every(x=>x.basis==="per100ml"&&x.source?.kind==="label"));
  assert.equal(searchDiaryDrinks("Fanta Orange Zero Sugar")[0].carbs,.4);
  assert.equal(searchDiaryDrinks("Pepsi Das Original")[0].kcal,28);
  assert.equal(searchDiaryDrinks("fritz-kola original")[0].extra.sugar,10.5);
});

test("declared upper limits round up for diary amounts and never replace absent extras with zero",()=>{
  const drink=searchDiaryDrinks("Gaffels Fassbrause Zitrone")[0];
  assert.deepEqual(drink.upper,["protein"]);
  assert.equal(drink.extra.fiber,undefined);
  const nutrition=computeDrinkNutrition(drink.basis,"233","",drink);
  assert.equal(nutrition.protein,.24);
  assert.equal(nutrition.kcal,60.58);
  const entries=parseDrinkEntries([{id:"a",ml:233,name:drink.name,nutrition,upper:["protein","sugar","unknown","protein"]}]);
  assert.deepEqual(entries[0].upper,["protein"]);
  assert.equal(searchDiaryDrinks("fritz kola super zero")[0].upper.includes("kcal"),true);
});

test("every curated drink has an HTTPS declaration, four valid core values, and consistent metadata",async()=>{
  const {brandedDrinkLabels}=await import("../lib/branded-drink-labels.mjs");
  const names=new Set();
  for(const item of brandedDrinkLabels){
    assert.ok(item.name.length>1&&item.name.length<=120&&!names.has(item.name),item.name);
    names.add(item.name);
    assert.equal(new URL(item.href).protocol,"https:",item.name);
    for(const key of ["kcal","protein","carbs","fat"])assert.ok(Number.isFinite(item[key])&&item[key]>=0,item.name);
    for(const key of item.upper??[])assert.ok((item[key]??item.extra?.[key])>0,item.name);
  }
  assert.ok(names.size>=95);
  assert.equal(searchDiaryDrinks("krombacher fassbrause naturtrueb")[0].kcal,29);
  assert.equal(searchDiaryDrinks("mezzo mix zero")[0].extra.sugar,.2);
  assert.equal(searchDiaryDrinks("fuze tea pfirsich rose zero")[0].kcal,1);
});

test("expanded manufacturer catalogs have distinct labels, browsable brands, extras and retained sources",()=>{
  assert.equal(searchDiaryDrinks("",{brand:"granini"}).length,37);
  assert.equal(searchDiaryDrinks("",{brand:"Alpro"}).length,16);
  const x=searchDiaryDrinks("granini cola orange")[0];
  assert.equal(x.kcal,37);
  assert.equal(x.basis,"per100ml");
  assert.ok(Number.isFinite(x.extra.sugar));
  const base={name:"Produkt",ml:200,nutrition:{kcal:2,protein:0,carbs:0,fat:0}};
  const rows=parseDrinkEntries([
    {...base,id:"good",sourceCode:"0123456789012"},
    {...base,id:"bad-url",sourceCode:"https://openfoodfacts.org/product/0123456789012"},
    {...base,id:"no-values",sourceCode:"0123456789012",nutrition:null},
  ]);
  assert.deepEqual(rows.map(row=>row.sourceCode),["0123456789012",undefined,undefined]);
});

test("repeat suggestions are bounded to today's and earlier account keys and retain the last exact portion", async()=>{
  const {recentDrinkStorageKeys,recentDrinkPortions}=await import("../lib/healthDrinks.mjs");
  const dates=recentDrinkStorageKeys("accountA","2026-03-30");
  assert.deepEqual(dates.map(key=>key.split(":").at(-1)),["2026-03-30","2026-03-29","2026-03-28","2026-03-27","2026-03-26","2026-03-25","2026-03-24"]);
  assert.ok(dates.every(key=>key.includes(":accountA:")));
  assert.deepEqual(recentDrinkStorageKeys("accountA","2026-02-31"),[]);
  const known={name:"Fassbrause",id:"a",ml:200,nutrition:{kcal:60,protein:0.2,carbs:15,fat:0},upper:["protein"],sourceCode:"4008287943344"};
  const newer={...known,id:"b",ml:300,nutrition:{...known.nutrition,kcal:90,protein:0.3,carbs:22.5}};
  const unknown={id:"u",name:"Unbekannt",ml:150,nutrition:null};
  const water={id:"w",name:"Wasser",ml:150,nutrition:{kcal:0,carbs:0,protein:0,fat:0}};
  const list=recentDrinkPortions([[known,newer,water],null,[unknown,known],[],[],[],[],[{...unknown,id:"expired",name:"Zu alt"}]]);
  assert.deepEqual(list.map(({recencyKey,...x})=>x),[newer,unknown]);
  assert.equal(recentDrinkPortions([Array.from({length:8},(_,i)=>({...unknown,id:String(i),name:String(i)}))]).length,5);
});

test("three exact 1.25-litre Pepsi Zero packages show the retailer source and retain their stated values",()=>{
  const results=searchDiaryDrinks("Pepsi Zero",{brand:"Pepsi",group:"cola"}).filter(row=>row.name.endsWith("(1,25 l)"));
  assert.equal(results.length,3);
  for(const [query,salt,article] of [["pepsi max",0.01,"7537010"],["pepsi zero kirsche",0.04,"7591599"],["pepsi zero zitrone",0.04,"9074005"]]){
    const row=searchDiaryDrinks(query)[0];
    assert.ok(row.name.endsWith("(1,25 l)"));
    assert.deepEqual(computeDrinkNutrition(row.basis,"330","",row),{kcal:1.65,carbs:0,protein:0,fat:0});
    assert.equal(row.extra.salt,salt);
    assert.equal(row.extra.sugar,0);
    assert.ok(row.source.href.endsWith("/"+article));
    assert.equal(row.source.label,"REWE-Packungsangabe pro 100 ml");
  }
});
