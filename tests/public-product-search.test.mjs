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

test("barcode lookup validates the check digit and only normalizes matched German beverage results",async()=>{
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
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,countries_tags:["en:france"]}},code).products.length,0);
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,categories_tags:["en:dietary-supplements"]}},code).products.length,0);
  assert.equal(parsePublicBarcodeProduct({...payload,product:{...payload.product,nutrition_data_per:"serving"}},code).products[0].drink,null);
});
