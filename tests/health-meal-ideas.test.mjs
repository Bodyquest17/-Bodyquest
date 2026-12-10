import test from "node:test";
import assert from "node:assert/strict";
import { findMealIdeas, mealIdeas, mealPage, mealCategories, mealStyles, MEALS_PAGE_SIZE } from "../lib/healthMealIdeas.mjs";

test("the catalog includes 114 distinct complete recipes for all meal types", () => {
  assert.equal(mealIdeas.length, 114);
  assert.equal(new Set(mealIdeas.map(({id}) => id)).size, mealIdeas.length);
  assert.equal(new Set(mealIdeas.map(({name}) => name)).size, mealIdeas.length);
  const categories = new Set(mealCategories.slice(1).map(([id]) => id));
  const styles = new Set(mealStyles.slice(1).map(([id]) => id));
  for (const recipe of mealIdeas) {
    assert.match(recipe.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(categories.has(recipe.category));
    assert.ok(styles.has(recipe.style));
    assert.ok(Number.isInteger(recipe.minutes) && recipe.minutes >= 5);
    assert.ok(recipe.ingredients.length >= 4 && recipe.ingredients.every((item) => item.trim()));
    assert.ok(recipe.steps.length >= 2 && recipe.steps.every((step) => step.trim().length > 20));
    assert.equal("kcal" in recipe, false);
  }
  assert.deepEqual(Object.fromEntries([...categories].map(category => [category, findMealIdeas({category}).length])), {breakfast:28,lunch:29,dinner:29,snack:28});
});

test("recipe name, ingredient and German spelling variants can all be searched", () => {
  for (const query of ["Zitrone Hahnchen", "Hähnchen Zitrone", "haehnchen ZITRONE"]) {
    assert.deepEqual(findMealIdeas({query}).map(({id}) => id), ["zitronen-haehnchen-bowl","kapern-haehnchen-gruene-bohnen"]);
  }
  assert.ok(findMealIdeas({query:"edamame erdnuss"}).some(({id}) => id === "erdnuss-soba-edamame"));
  assert.equal(findMealIdeas({query:"Bleistiftregal"}).length, 0);
});

test("meal, dietary style and time filters are intersected without mixing meat or fish into vegetarian results", () => {
  const quickPlants = findMealIdeas({category:"lunch", style:"plant", quick:true});
  assert.ok(quickPlants.length > 0);
  assert.ok(quickPlants.every((recipe) => recipe.category === "lunch" && recipe.style === "plant" && recipe.minutes <= 20));
  const vegetarian = findMealIdeas({style:"vegetarian"});
  assert.ok(vegetarian.some(({style}) => style === "plant"));
  assert.ok(vegetarian.some(({style}) => style === "vegetarian"));
  assert.ok(vegetarian.every(({style}) => style === "plant" || style === "vegetarian"));
  assert.deepEqual(findMealIdeas({category:"snack", style:"fish"}), []);
});

test("the initial page is varied and paging never duplicates or omits a recipe", () => {
  const results = findMealIdeas();
  assert.equal(results.length, mealIdeas.length);
  assert.equal(new Set(mealPage(results).items.map(({category}) => category)).size, 4);
  assert.equal(mealPage(results).items.length, MEALS_PAGE_SIZE);
  const pages = Array.from({length: mealPage(results).pages}, (_, index) => mealPage(results, index).items).flat();
  assert.deepEqual(pages, results);
  assert.equal(mealPage(results, -1).index, 0);
  assert.equal(mealPage(results, 900).index, mealPage(results).pages - 1);
  assert.deepEqual(mealPage([], 9), {items:[], index:0, pages:1});
});

test("recipe favorites accept only distinct known recipes and toggle consistently", async()=>{
  const {readMealFavorites,toggleMealFavorite}=await import("../lib/healthMealIdeas.mjs");
  const [a,b]=mealIdeas.map(({id})=>id);
  assert.deepEqual(readMealFavorites(JSON.stringify([a,a,"unknown",{},b])),[a,b]);
  assert.deepEqual(readMealFavorites("{bad"),[]);
  assert.deepEqual(toggleMealFavorite([a],b),[a,b]);
  assert.deepEqual(toggleMealFavorite([a,b],a),[b]);
  assert.deepEqual(toggleMealFavorite([a],"unknown"),[a]);
});


test("new meals are independently searchable in each time of day", () => {
  for (const [category, id, query] of [
    ["breakfast", "hirse-blaubeer-schale", "hirse blaubeeren"],
    ["lunch", "bulgur-taboule-kichererbsen", "bulgur taboule"],
    ["dinner", "haehnchen-kichererbsen-tajine", "haehnchen aprikosen"],
    ["snack", "edamame-limette", "edamame schoten"],
  ]) {
    assert.ok(findMealIdeas({category, query}).some(meal => meal.id === id));
    assert.equal(findMealIdeas({category:"breakfast", query}).some(meal => meal.id === id), category === "breakfast");
  }
});

test("recipe time budgets are estimated cutoffs and exclude prep that requires overnight soaking", () => {
  const overnight="karotten-overnight-oats";
  assert.ok(findMealIdeas().some(recipe=>recipe.id===overnight && recipe.overnight));
  const counts=[10,20,30].map(maxMinutes=>{
    const recipes=findMealIdeas({maxMinutes});
    assert.ok(recipes.every(recipe=>recipe.minutes<=maxMinutes&&!recipe.overnight));
    return recipes.length;
  });
  assert.ok(counts[0]>0 && counts[0]<counts[1] && counts[1]<counts[2]);
  assert.equal(findMealIdeas({maxMinutes:17}).length,findMealIdeas().length);
  assert.deepEqual(findMealIdeas({quick:true}),findMealIdeas({maxMinutes:20}));
});

test("new recipe filter finds twelve additions for each meal and composes with existing filters", () => {
  for (const [category] of mealCategories.slice(1)) {
    assert.equal(findMealIdeas({category, onlyNew:true}).length, 12);
  }
  assert.ok(findMealIdeas({query:"huettenkaese radieschen",onlyNew:true}).some(r=>r.id==="brot-huettenkaese-radieschen"));
  assert.deepEqual(findMealIdeas({category:"lunch",style:"vegetarian",maxMinutes:20,query:"Linsennudeln",onlyNew:true}).map(r=>r.id), ["linsenfusilli-brokkoli-zitronenquark"]);
  assert.deepEqual(findMealIdeas({category:"dinner",style:"plant",maxMinutes:20,query:"one pot",onlyNew:true}), []);
  assert.ok(findMealIdeas({category:"dinner",query:"one pot",onlyNew:true}).some(r=>r.id==="pilz-graupen-topf"));
  assert.ok(findMealIdeas({onlyNew:true}).every(r=>r.tags.length>=2));
});

test("latest recipes lead the new results and work with meal, time, style and ingredient filters", () => {
  assert.deepEqual(mealPage(findMealIdeas({onlyNew:true})).items.map(({id})=>id), [
    "kartoffelroesti-kraeuterquark","erbsen-zitronen-spaetzle","kapern-haehnchen-gruene-bohnen","ananas-spiesse-kokosjoghurt",
  ]);
  assert.deepEqual(findMealIdeas({onlyNew:true,category:"lunch",style:"plant",maxMinutes:10,query:"kichererbsen sellerie"}).map(({id})=>id), ["garbanzos-sellerie-fladen"]);
  assert.deepEqual(findMealIdeas({onlyNew:true,category:"dinner",style:"fish",maxMinutes:30,query:"kabeljau fenchel"}), []);
  assert.deepEqual(findMealIdeas({onlyNew:true,category:"dinner",style:"fish",query:"kabeljau fenchel"}).map(({id})=>id), ["kabeljau-fenchel-blech"]);
});

test("each new plate is independently searchable by ingredient, meal and time, without changing previous recipes", () => {
  for (const [category,id,query,style,maxMinutes] of [
    ["breakfast","kartoffelroesti-kraeuterquark","roesti schnittlauch","vegetarian",30],
    ["lunch","erbsen-zitronen-spaetzle","spaetzle erbsen","vegetarian",20],
    ["dinner","kapern-haehnchen-gruene-bohnen","kapern bohnen","meat",undefined],
    ["snack","ananas-spiesse-kokosjoghurt","ananas kokosjoghurt","plant",20],
  ]) {
    const found=findMealIdeas({category,style,maxMinutes,query,onlyNew:true});
    assert.deepEqual(found.map(r=>r.id),[id]);
    assert.ok(found[0].ingredients.every(value=>/\d|[¼½¾]/.test(value)));
    assert.ok(found[0].steps.length>=2);
  }
  assert.equal(mealIdeas.filter(meal=>meal.id==="orange-mohn-griess").length,1);
});
