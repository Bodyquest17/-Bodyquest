import test from "node:test";
import assert from "node:assert/strict";
import {publicProductSearchUrl,parsePublicProductResults} from "../lib/public-product-search.mjs";

const good={code:"1234567890123",product_name:"Fassbrause Zitrone",brands:["xx:Beispiel"],countries:["en:germany"],categories:["en:beverages"],
  nutrition_data_per:"100ml",nutriments:{"energy-kcal_100g":32,fat_100g:0,carbohydrates_100g:8,proteins_100g:0,sugars_100g:7}};
test("search is fixed to a German scope and user text cannot add operators",()=>{
  const url=new URL(publicProductSearchUrl("drinks",'Cola" OR categories:"*',2));
  assert.equal(url.origin,"https://search.openfoodfacts.org");
  assert.equal(url.searchParams.get("q"),'"Cola" AND "OR" AND "categories" AND countries:"en:germany" AND categories:"en:beverages"');
  assert.equal(url.searchParams.get("page"),"2");
  assert.equal(publicProductSearchUrl("drinks","a"),null);
  assert.equal(publicProductSearchUrl("drinks","Cola",11),null);
  assert.equal(publicProductSearchUrl("anything","Cola"),null);
});
test("German beverage rows require scoping; unknown basis and missing values stay manual",()=>{
  const {products,more}=parsePublicProductResults({page:1,page_count:3,hits:[
    good,good,{...good,code:"1234567890124",obsolete:true},
    {...good,code:"1234567890125",countries:["en:france"]},
    {...good,code:"1234567890126",nutriments:{"energy-kcal_100g":28}},
    {...good,code:"1234567890127",nutrition_data_per:"serving"},
    {...good,code:"1234567890128",nutrition_data_per:"100g"},
    {...good,code:"1234567890129",categories:["en:dietary-supplements"]},
  ]},"drinks");
  assert.equal(products.length,4);assert.equal(more,true);
  assert.equal(products[0].drink.basis,"per100ml");
  assert.equal(products[0].drink.kcal,32);
  assert.equal(products[0].drink.fat,0);
  assert.equal(products[0].extra.sugar,7);
  assert.equal(products[1].drink,null);
  assert.deepEqual(products[1].partial,{kcal:28});
  assert.equal(products[2].drink,null);
  assert.equal(products[3].drink.basis,"per100g");
  assert.equal(products[3].link,"https://de.openfoodfacts.org/produkt/1234567890128");
  const sup=parsePublicProductResults({hits:[{...good,categories:["en:dietary-supplements"]}]},"supplements").products[0];
  assert.equal(sup.drink,null);
});

test("barcode lookup validates the check digit and limits automatic nutrient transfer to matched German beverage results",async()=>{
  const {normalizeProductBarcode,publicProductBarcodeUrl,parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  const code="4008287943344";
  assert.equal(normalizeProductBarcode("4 008287 943344"),code);
  assert.equal(normalizeProductBarcode("4008287943345"),null);
  assert.equal(normalizeProductBarcode("00000000"),null);
  assert.equal(normalizeProductBarcode("URL/4008287943344"),null);
  assert.equal(new URL(publicProductBarcodeUrl(code)).pathname,"/api/v2/product/"+code);
  const payload={status:1,code,product:{...good,code,product_name_de:"Fassbrause Zitrone",brands:"Beispiel",
    countries_tags:["en:germany"],categories_tags:["en:beverages"]}};
  assert.equal(parsePublicBarcodeProduct(payload,code).products[0].drink.kcal,32);
  assert.equal(parsePublicBarcodeProduct(payload,"5449000000996").products.length,0);
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,countries_tags:["en:france"]}},code).products[0].drink,null);
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,categories_tags:["en:dietary-supplements"]}},code).products.length,0);
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,nutrition_data_per:"serving"}},code).products[0].drink,null);
});

test("exact barcodes without a confirmed German market have a name and source but no online label values",async()=>{
  const {parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  const code="4008287943344";
  const product={...good,code,product_name_de:"Fassbrause Zitrone",brands:"Beispiel",categories_tags:["en:beverages"],
    quantity:"330 ml",nutrition_data_per:"100g",nutriments:{...good.nutriments,sugars_modifier:"<"}};
  for(const countries_tags of [undefined,null,[],["en:france"]]){
    const raw={status:1,code,product:{...product,countries_tags}};
    assert.deepEqual(parsePublicBarcodeProduct(raw,code),{products:[{
      food:null,drink:null,code,title:"Fassbrause Zitrone · Beispiel",link:"https://de.openfoodfacts.org/produkt/"+code,
      basis:null,partial:{},extra:{},modifiers:{},volumeConflict:false,marketUnverified:true
    }],more:false});
    assert.equal(parsePublicBarcodeProduct(raw,code,"foods").products.length,0);
  }
  const bread=parsePublicBarcodeProduct({status:1,product:{...product,product_name_de:"Kornbrot",
    categories_tags:["en:breads"],countries_tags:["en:france"]}},code,"foods").products[0];
  assert.equal(bread.title,"Kornbrot · Beispiel");
  assert.equal(bread.marketUnverified,true);
  assert.equal(bread.food,null);
});

test("barcode fallback rejects invalid identity, obsolete data, wrong and unknown classifications",async()=>{
  const {parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  const code="4008287943344";
  const product={code,product_name:"Fassbrause",categories_tags:["en:beverages"],countries_tags:["en:france"]};
  for(const changes of [{code:"4008287943345"},{code:"5449000000996"},{obsolete:"on"},{obsolete:1},
    {obsolete:"unexpected"},{product_name:" "},{categories_tags:[]},{categories_tags:undefined},
    {categories_tags:["en:beverages","en:dietary-supplements"]},{countries_tags:"en:france"},
    {categories_tags:["en:breads"]},{categories_tags:["en:beverages",null]},{countries_tags:[false]}]){
    assert.equal(parsePublicBarcodeProduct({status:1,code,product:{...product,...changes}},code).products.length,0);
  }
  assert.equal(parsePublicBarcodeProduct({status:0,code,product},code).products.length,0);
  assert.equal(parsePublicBarcodeProduct({status:1,code:"5449000000996",product},code).products.length,0);
  assert.equal(parsePublicBarcodeProduct({status:1,code,product},"4008287943345").products.length,0);
  const upc="012000001536",ean="0012000001536";
  const match=parsePublicBarcodeProduct({status:1,code:upc,product:{...product,code:ean}},upc).products[0];
  assert.equal(match.code,ean);
  assert.equal(match.marketUnverified,true);
});

test("label upper bounds remain conservative for search, barcode, and portion",async()=>{
  const {parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  const {computeDrinkNutrition}=await import("../lib/healthDrinks.mjs");
  const code="4008287943344";
  const item={...good,code,nutriments:{...good.nutriments,proteins_100g:0.1,proteins_modifier:"<",
    sugars_100g:0.1,sugars_modifier:"<",salt_100g:0.01,salt_modifier:"~"}};
  const fromSearch=parsePublicProductResults({hits:[item]},"drinks").products[0];
  const fromBarcode=parsePublicBarcodeProduct({status:1,product:{...item,countries_tags:item.countries,categories_tags:item.categories}},code).products[0];
  for(const entry of [fromSearch,fromBarcode]){
    assert.deepEqual(entry.modifiers,{protein:"<",sugar:"<",salt:"≈"});
    assert.deepEqual(entry.drink.upper,["protein","sugar"]);
    assert.deepEqual(entry.drink.extra,{sugar:0.1});
    assert.equal(computeDrinkNutrition("per100ml","333","",entry.drink).protein,0.34);
  }
});

test("qualified core values and conflicting volume-pack basis require manual entry",async()=>{
  const {parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  for(const modifier of ["~",">","≥","-","__proto__","unknown"]){
    const row={...good,nutriments:{...good.nutriments,"energy-kcal_modifier":modifier}};
    assert.equal(parsePublicProductResults({hits:[row]},"drinks").products[0].drink,null);
  }
  // German manufacturer label is per 100 ml, while the multi-market online record reports per 100 g.
  const code="5449000000996";
  const item={...good,code,quantity:"330 ml",nutrition_data_per:"100g",countries_tags:["en:germany","en:spain"],categories_tags:["en:beverages"]};
  const coke=parsePublicBarcodeProduct({status:1,product:item},code).products[0];
  assert.equal(coke.basis,"per100g");
  assert.equal(coke.volumeConflict,true);
  assert.equal(coke.drink,null);
  const local=parsePublicBarcodeProduct({status:1,product:{...item,nutrition_data_per:"100ml"}},code).products[0];
  assert.equal(local.volumeConflict,false);
  assert.equal(local.drink.basis,"per100ml");
});

test("the German packaged food catalog requires exact label values per 100 g before transfer",async()=>{
  const {parsePublicBarcodeProduct}=await import("../lib/public-product-search.mjs");
  const code="4008287943344";
  const item={...good,code,product_name:"Fixture Brot",categories:["en:breads"],quantity:"500 g",nutrition_data_per:"100g"};
  const url=new URL(publicProductSearchUrl("foods","Korn Brot"));
  assert.match(url.searchParams.get("q"), /AND countries:"en:germany" AND NOT categories:"en:beverages"/);
  const parse=x=>parsePublicProductResults({hits:[x]},"foods").products[0];
  const food=parse(item).food;
  assert.equal(food.protein,0);
  assert.equal(food.source.kind,"community");
  assert.equal(parse({...item,nutrition_data_per:"100ml"}).food,null);
  assert.equal(parse({...item,nutriments:{...item.nutriments,proteins_modifier:"<"}}).food,null);
  assert.equal(parse({...item,quantity:"330 ml"}).food,null);
  assert.equal(parse({...item,categories:["en:beverages"]}),undefined);
  assert.equal(parse({...item,categories:["en:dietary-supplements"]}),undefined);
  assert.equal(parse({...item,countries:["en:france"]}),undefined);
  const product={...item,countries_tags:item.countries,categories_tags:item.categories};
  assert.equal(parsePublicBarcodeProduct({status:1,product},code,"foods").products[0].food.kcal,32);
});

test("the added sport labels distinguish two Whey formulas and declared creatine from macros",async()=>{
  const {searchSupplements,catalogSupplementNutrition}=await import("../lib/supplement-catalog.mjs");
  const one=q=>searchSupplements(q).flatMap(g=>g.matches)[0];
  const latte=one("ESN Designer Whey Iced Latte");
  assert.equal(latte.per100.protein,77);
  assert.match(latte.flavor,/Standbeutel/);
  const clear=one("Doppelherz Clear Whey Pfirsich Eistee");
  assert.equal(catalogSupplementNutrition(clear,"scoops","3","10").macros.protein,23.7);
  const creatine=one("Doppelherz Creapure");
  assert.equal(catalogSupplementNutrition(creatine,"grams","3,5","").active,3);
  assert.equal(catalogSupplementNutrition(creatine,"grams","3,5","").unknown,true);
});
