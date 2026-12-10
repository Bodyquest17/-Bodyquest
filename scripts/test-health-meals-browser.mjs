import assert from "node:assert/strict";
import { findMealIdeas, mealCategories, mealIdeas } from "../lib/healthMealIdeas.mjs";
import { getMealImage } from "../lib/healthMealImages.mjs";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin = process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018", backend = "https://bq-fixture.invalid";
const uid = "11111111-0000-0000-0000-000000000001";
const profile = { id:uid, username:"Fixture", onboarding_done:true, goals_secondary:[], total_xp:0, level:1, weight_kg:80, height_cm:180, age:28, notifications:{} };
const authUser = { id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session = { access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser };
const fixtureDiary = {
  steps:7333, waterMl:1000, sleepMinutes:480, note:"Fixture unchanged",
  meals:[{id:"fixture-meal",type:"Mittagessen",name:"Unverändertes Test-Essen",amount:"100 g",kcal:124,protein:7,carbs:22,fat:2}],
  supplements:[],
};
const browser = await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}), args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop", {viewport:{width:1280,height:840}}],["mobile", {...devices["Pixel 7"],viewport:{width:320,height:800}}]]) {
    const context = await browser.newContext({...device,locale:"de-DE"});
    const requests=[];
    await context.addInitScript(({session,fixtureDiary}) => {
      const now = new Date();
      const p = (n) => String(n).padStart(2,"0");
      const key = `bodyquest-health:${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`;
      if(!localStorage.getItem("sb-bq-fixture-auth-token")) localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(fixtureDiary));
    },{session,fixtureDiary});
    await context.route("**/*",route => {
      const req=route.request(), url=new URL(req.url());
      if (url.origin === origin) return route.continue();
      if (url.origin !== backend) return route.abort();
      requests.push([req.method(),url.pathname]);
      const headers = {"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if (req.method() === "OPTIONS") return route.fulfill({status:204,headers});
      return route.fulfill({ status:200, headers, json: url.pathname === "/rest/v1/profiles" ? {...profile,id:url.searchParams.get("id").replace(/^eq\./,"")} : [] });
    });
    const page=await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(45000);
    await page.goto(origin+"/health");
    const foodLink=page.getByRole("link",{name:/^Ernährung/});
    if(mode==="desktop") {
      await foodLink.focus();
      await page.keyboard.press("Enter");
    } else await foodLink.tap();
    await page.waitForFunction(()=>document.activeElement?.id==="health-food");
    await page.getByRole("link",{name:"Rezepte",exact:true}).click();
    assert.equal(new URL(page.url()).hash,"#health-meals");
    const recipe=page.getByRole("region",{name:"Mahlzeiten & Rezepte"});
    await recipe.waitFor();
    await page.waitForFunction(()=>document.activeElement?.id==="health-meals-title");
    const recipeHeading=recipe.getByRole("heading",{name:"Mahlzeiten & Rezepte",exact:true});
    assert.equal(await recipeHeading.evaluate(heading=>{
      const rect=heading.getBoundingClientRect();
      return rect.top>=0&&rect.bottom<=innerHeight;
    }),true);
    assert.equal(await recipe.getByRole("status").innerText(),"114 Rezepte");
    assert.equal(await recipe.getByRole("heading",{level:4}).count(),4);
    for (const [label, count] of [["Frühstück",28],["Mittagessen",29],["Abendessen",29],["Snacks",28]]) {
      await recipe.getByRole("button",{name:label,exact:true}).click();
      assert.equal(await recipe.getByRole("status").innerText(),count+" Rezepte");
    }
    await recipe.getByRole("button",{name:"Alle",exact:true}).click();
    const imageFilter=recipe.getByRole("button",{name:"Mit Bild",exact:true});
    const imageRequests=[];
    page.on("request",request=>{
      if (new URL(request.url()).pathname.startsWith("/meal-ideas/")) imageRequests.push(new URL(request.url()).pathname);
    });
    await imageFilter.click();
    const imageRecipes=mealIdeas.filter(meal=>getMealImage(meal.id));
    assert.equal(await recipe.getByRole("status").innerText(),imageRecipes.length+" Rezepte");
    assert.equal(await recipe.getByRole("img").count(),0);
    assert.deepEqual(imageRequests,[]);
    for (const {category,name,id} of imageRecipes) {
      const label=mealCategories.find(([value])=>value===category)[1];
      await recipe.getByRole("button",{name:label,exact:true}).click();
      await recipe.getByRole("searchbox").fill(name);
      const filtered=findMealIdeas({category,query:name}).filter(meal=>getMealImage(meal.id));
      assert.equal(await recipe.getByRole("status").innerText(),filtered.length+(filtered.length===1?" Rezept":" Rezepte"));
      await recipe.getByRole("button",{name:String(name),exact:false}).filter({has:page.getByText(name,{exact:true})}).click();
      const visual=recipe.getByRole("img");
      await visual.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector("#health-meals img")?.naturalWidth===768);
      assert.equal(await visual.getAttribute("src"),"/meal-ideas/"+id+"-v1.webp");
      assert.ok((await visual.getAttribute("alt")).length>10);
      assert.equal(await visual.getAttribute("loading"),"lazy");
      assert.ok(await recipe.getByText("KI-Serviervorschlag",{exact:true}).isVisible());
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    }
    assert.deepEqual(imageRequests,imageRecipes.map(({id})=>"/meal-ideas/"+id+"-v1.webp"));
    await recipe.getByRole("button",{name:"Filter zurücksetzen"}).click();
    const newFilter=recipe.getByRole("button",{name:"Neu hinzugefügt",exact:true});
    await newFilter.click();
    assert.equal(await newFilter.getAttribute("aria-pressed"),"true");
    assert.equal(await recipe.getByRole("status").innerText(),"48 Rezepte");
    for (const [title, ingredient] of [
      ["Kartoffelrösti mit Kräuterquark","100 g Magerquark"],
      ["Erbsen-Spätzle mit Zitrone","15 g würziger Hartkäse mit mikrobiellem Lab"],
      ["Zitronen-Kapern-Hähnchen mit grünen Bohnen","130 g grüne Bohnen"],
      ["Warme Ananas-Spieße mit Kokosjoghurt","160 g frische Ananas"],
    ]) {
      const row=recipe.getByRole("button",{name:new RegExp("^"+title)});
      await row.click();
      await recipe.getByText(ingredient,{exact:true}).waitFor();
      await row.click();
    }
    await recipe.getByRole("button",{name:"Mittagessen",exact:true}).click();
    assert.equal(await recipe.getByRole("status").innerText(),"12 Rezepte");
    await recipe.getByRole("searchbox").fill("Edamame Orange");
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    await recipe.getByRole("button",{name:/^Couscous-Salat mit Edamame/}).click();
    assert.equal(await recipe.getByText("100 g TK-Edamame ohne Schote",{exact:true}).isVisible(),true);
    await recipe.getByRole("searchbox").fill("Linsennudeln");
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    await recipe.getByRole("button",{name:/^Linsenfusilli/}).click();
    assert.equal(await recipe.getByText("75 g rote Linsenfusilli, trocken",{exact:true}).isVisible(),true);
    await recipe.getByRole("button",{name:"Filter zurücksetzen"}).click();

    assert.equal(await page.getByRole("heading",{name:"Ernährung",exact:true}).isVisible(),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
    const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:"))));
    await recipe.getByRole("button",{name:/^Apfel-Zimt-Porridge/}).click();
    assert.equal(await recipe.getByText("50 g Haferflocken").isVisible(),true);
    const porridgeImageCount=getMealImage("apfel-zimt-porridge")?1:0;
    assert.equal(await recipe.getByRole("img").count(),porridgeImageCount);
    assert.equal(await recipe.getByText("KI-Serviervorschlag",{exact:true}).count(),porridgeImageCount);
    await recipe.getByRole("button",{name:/^Zitronen-Hähnchen-Bowl/}).click();
    assert.equal(await recipe.getByText("50 g Haferflocken").isVisible(),false);
    assert.equal(await recipe.getByText("150 g Hähnchenbrust",{exact:true}).isVisible(),true);
    const shoppingMeal=mealIdeas.find(meal=>meal.id==="zitronen-haehnchen-bowl");
    const shoppingExpected=[shoppingMeal.name+" · ca. 1 Portion",...shoppingMeal.ingredients.map(item=>"- "+item)].join("\n");
    await page.evaluate(() => {
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async text=>{window.copiedRecipeFixture=text;}}});
    });
    const copyButton=recipe.getByRole("button",{name:"Zutaten kopieren",exact:true});
    await copyButton.click();
    await recipe.getByText("Zutaten kopiert.",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.copiedRecipeFixture),shoppingExpected);
    await page.evaluate(() => {
      Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async ()=>{throw new Error("Permission denied");}}});
    });
    await copyButton.click();
    const manual=recipe.getByRole("textbox",{name:"Einkaufsliste zum manuellen Kopieren",exact:true});
    await manual.waitFor();
    assert.equal(await manual.inputValue(),shoppingExpected);
    await page.waitForFunction(()=>document.activeElement?.id==="health-meal-shopping-zitronen-haehnchen-bowl");
    assert.equal(await manual.evaluate(el=>el.selectionStart===0 && el.selectionEnd===el.value.length),true);
    const nextPage=recipe.getByRole("button",{name:"Nächste Rezeptseite"});
    if (mode==="desktop") {
      await nextPage.focus();
      await page.keyboard.press("Enter");
    } else await nextPage.tap();
    assert.equal(await recipe.getByRole("heading",{name:"Rezeptauswahl"}).evaluate(el=>el===document.activeElement && el.getBoundingClientRect().top>=0 && el.getBoundingClientRect().bottom<=innerHeight),true);
    if (mode==="desktop") {
      await page.keyboard.press("Tab");
      assert.equal(await recipe.getByRole("list",{name:"Passende Rezepte"}).getByRole("button").first().evaluate(el=>el===document.activeElement),true);
    }
    assert.equal(await recipe.getByText("Seite 2 von 29").isVisible(),true);
    assert.equal(await recipe.getByText("150 g Hähnchenbrust",{exact:true}).isVisible(),false);
    await recipe.getByRole("button",{name:"Mittagessen",exact:true}).click();
    await recipe.getByRole("combobox",{name:"Ernährungsstil"}).selectOption("plant");
    const time=recipe.getByRole("combobox",{name:"Zeitbudget"});
    await time.selectOption("20");
    await recipe.getByRole("searchbox",{name:"Rezept oder Zutat suchen"}).fill("Erdnuss");
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    assert.equal(await recipe.getByRole("button",{name:/^Erdnuss-Soba/}).isVisible(),true);
    await time.selectOption("10");
    assert.equal(await recipe.getByRole("status").innerText(),"0 Rezepte");
    await time.selectOption("30");
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    await recipe.getByRole("searchbox",{name:"Rezept oder Zutat suchen"}).fill("keine-zutat-123");
    assert.equal(await recipe.getByText(/^Keine Treffer/).isVisible(),true);
    await recipe.getByRole("button",{name:"Filter zurücksetzen"}).click();
    assert.equal(await recipe.getByRole("status").innerText(),"114 Rezepte");
    assert.equal(await recipe.getByRole("searchbox").evaluate(el=>el===document.activeElement),true);
    await recipe.getByRole("searchbox").fill("Karotten Overnight");
    await recipe.getByRole("button",{name:/^Karotten-Overnight-Oats/}).waitFor();
    await time.selectOption("10");
    assert.equal(await recipe.getByRole("status").innerText(),"0 Rezepte");
    await recipe.getByText(/^Geschätzte Zubereitungszeit/).waitFor();
    await recipe.getByRole("button",{name:"Filter zurücksetzen"}).click();
    assert.equal(await time.inputValue(),"");
    const after=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:"))));
    assert.deepEqual(after,before);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    await page.getByRole("link",{name:"Essen",exact:true}).click();
    await page.getByText("Mahlzeit hinzufügen oder bearbeiten",{exact:true}).click();
    await page.getByText("Katalog und Barcode",{exact:true}).click();
    await page.getByLabel("Lebensmittel suchen").waitFor();
    await page.goBack();
    await recipe.waitFor();
    await page.reload();
    await recipe.waitFor();
    assert.equal(new URL(page.url()).hash,"#health-meals");
    const star=recipe.getByRole("button",{name:"Rezept merken: Apfel-Zimt-Porridge",exact:true});
    const favorites=recipe.getByRole("button",{name:"Nur gemerkte Rezepte",exact:true});
    assert.equal(await star.getAttribute("aria-pressed"),"false");
    await star.click();
    assert.equal(await star.getAttribute("aria-pressed"),"true");
    assert.equal(await star.evaluate(el=>Math.round(el.getBoundingClientRect().width)),44);
    await favorites.click();
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    await recipe.getByRole("button",{name:"Mittagessen",exact:true}).click();
    assert.equal(await recipe.getByRole("status").innerText(),"0 Rezepte");
    await page.reload();
    await recipe.waitFor();
    await favorites.click();
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    const alt={...session,user:{...authUser,id:"11111111-0000-0000-0000-000000000002"}};
    await page.evaluate(data=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(data)),alt);
    await page.reload();
    await recipe.waitFor();
    await favorites.click();
    await recipe.getByText(/^Noch keine Rezepte gemerkt/).waitFor();
    assert.equal(await recipe.getByRole("status").innerText(),"0 Rezepte");
    await page.evaluate(data=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(data)),session);
    await page.reload();
    await recipe.waitFor();
    await favorites.click();
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    await star.click();
    await recipe.getByText(/^Noch keine Rezepte gemerkt/).waitFor();
    assert.equal(await favorites.evaluate(el=>el===document.activeElement),true);
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:")))),before);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
    await page.getByRole("link",{name:"Essen",exact:true}).click();
    await page.getByLabel("Was hast du gegessen?").fill("3 Lachs To");
    const presets=page.getByRole("group",{name:"Passende Mahlzeiten"});
    await presets.getByRole("button",{name:"Lachs-Sandwich",exact:true}).click();
    await page.getByLabel("Gramm: Lachs, geräuchert").waitFor();
    assert.equal(await page.getByLabel("Gramm: Lachs, geräuchert").inputValue(),"120");
    assert.equal(await page.getByLabel("Gramm: Toastbrot").inputValue(),"150");
    assert.equal(await page.getByLabel("Gramm: Gouda in Scheiben").inputValue(),"60");
    assert.equal(await page.getByLabel("Gramm: Frischkäse natur").inputValue(),"45");
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:")))),before);
    await page.getByLabel("Was hast du gegessen?").fill("Bana");
    await page.getByRole("group",{name:"Passende Lebensmittel"}).getByRole("button",{name:"Banane",exact:true}).click();
    assert.equal(await page.getByLabel("Gramm: Banane").inputValue(),"120");
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:")))),before);
    await page.getByText(/^\d{3,} Einträge in der Bibliothek · Quellen$/).waitFor();
    await page.getByLabel("Was hast du gegessen?").fill("Pizz");
    await page.getByRole("group",{name:"Passende Lebensmittel"}).getByRole("button",{name:"Pizza Margherita",exact:true}).click();
    assert.equal(await page.getByLabel("Gramm: Pizza Margherita").inputValue(),"280");
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:")))),before);
    await page.getByLabel("Was hast du gegessen?").fill("Lachs Toast Sandwich mit Käse und frisch käse zwei Stück");
    const ingredients=page.getByLabel("Vorgeschlagene Zutaten");
    assert.equal(await ingredients.getByLabel("Gramm: Lachs, geräuchert").inputValue(),"80");
    assert.equal(await ingredients.getByLabel("Gramm: Frischkäse natur").inputValue(),"30");
    await ingredients.getByLabel("Gramm: Lachs, geräuchert").fill("90");
    await page.getByRole("combobox",{name:"Mahlzeittyp für Schnellerfassung"}).selectOption("Abendessen");
    await page.getByRole("button",{name:"Ins Tagebuch"}).click();
    const saved=await page.evaluate(()=>{
      const key=Object.keys(localStorage).find(k=>k.startsWith("bodyquest-health:"));
      return JSON.parse(localStorage.getItem(key));
    });
    assert.equal(saved.meals.length,2);
    assert.deepEqual(saved.meals[0],{...fixtureDiary.meals[0],foodMicroParts:[]});
    assert.equal(saved.meals[1].amount,"ca. 260 g");
    assert.equal(saved.meals[1].type,"Abendessen");
    assert.equal(saved.meals[1].ownerId,uid);
    const recents=page.getByRole("region",{name:"Zuletzt gegessen"});
    assert.equal(await recents.getByRole("button",{name:/Unverändertes Test-Essen/}).count(),0);
    const repeat=recents.getByRole("button",{name:/Nochmal eintragen: Lachs Toast Sandwich/});
    await repeat.waitFor();
    await repeat.click();
    assert.equal(await recents.getByLabel("Portion (g)").inputValue(),"260");
    await recents.getByRole("button",{name:"Abbrechen",exact:true}).click();
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith("bodyquest-health:"))))),saved);
    await repeat.click();
    await recents.getByLabel("Portion (g)").fill("0");
    assert.equal(await recents.getByRole("button",{name:"Erneut ins Tagebuch"}).isDisabled(),true);
    await recents.getByLabel("Portion (g)").fill("130");
    await recents.getByLabel("Mahlzeit",{exact:true}).selectOption("Mittagessen");
    await recents.getByRole("button",{name:"Erneut ins Tagebuch"}).click();
    await recents.getByRole("status").waitFor();
    const updated=await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith("bodyquest-health:")))));
    assert.equal(updated.meals.length,3);
    assert.deepEqual(updated.meals.slice(0,2),saved.meals);
    assert.equal(updated.meals[2].amount,"ca. 130 g");
    assert.equal(updated.meals[2].kcal,Math.round(saved.meals[1].kcal*5)/10);
    assert.equal(updated.meals[2].type,"Mittagessen");
    assert.notEqual(updated.meals[2].id,saved.meals[1].id);
    await page.reload();
    await repeat.waitFor();
    assert.equal(await repeat.count(),1);
    await page.evaluate(data=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(data)),alt);
    await page.reload();
    await recents.getByText(/^Neue Tagebucheinträge/).waitFor();
    assert.equal(await repeat.count(),0);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
    await context.close();
    console.log(`BodyQuest /health verified ${mode}: navigation, 114 recipes in four meal types, accordion, pagination, combinable filters, no overflow, deep link/back, favorites isolation and preserved diary.`);
  }
} finally {
  await browser.close();
}
