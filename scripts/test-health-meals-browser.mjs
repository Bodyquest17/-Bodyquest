import assert from "node:assert/strict";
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
  for (const [mode,device] of [["desktop", {viewport:{width:1280,height:840}}],["mobile", {...devices["Pixel 7"],viewport:{width:360,height:800}}]]) {
    const context = await browser.newContext(device);
    const requests=[];
    await context.addInitScript(({session,fixtureDiary}) => {
      const now = new Date();
      const p = (n) => String(n).padStart(2,"0");
      const key = `bodyquest-health:${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`;
      if(!localStorage.getItem("sb-bq-fixture-auth-token")) localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));
      localStorage.setItem(key,JSON.stringify(fixtureDiary));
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
    await page.goto(origin+"/health");
    await page.getByRole("link",{name:/^Ernährung/}).click();
    await page.getByRole("heading",{name:"Ernährung",exact:true}).waitFor();
    await page.getByRole("link",{name:"Rezepte",exact:true}).click();
    assert.equal(new URL(page.url()).hash,"#health-meals");
    const recipe=page.getByRole("region",{name:"Mahlzeiten & Rezepte"});
    await recipe.waitFor();
    assert.equal(await recipe.getByRole("status").innerText(),"34 Rezepte");
    assert.equal(await recipe.getByRole("heading",{level:3}).count(),4);
    assert.equal(await page.getByRole("heading",{name:"Ernährung",exact:true}).isVisible(),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
    const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:"))));
    await recipe.getByRole("button",{name:/^Apfel-Zimt-Porridge/}).click();
    assert.equal(await recipe.getByText("50 g Haferflocken").isVisible(),true);
    await recipe.getByRole("button",{name:/^Zitronen-Hähnchen-Bowl/}).click();
    assert.equal(await recipe.getByText("50 g Haferflocken").isVisible(),false);
    assert.equal(await recipe.getByText("150 g Hähnchenbrust",{exact:true}).isVisible(),true);
    await recipe.getByRole("button",{name:"Nächste Rezeptseite"}).click();
    assert.equal(await recipe.getByText("Seite 2 von 9").isVisible(),true);
    assert.equal(await recipe.getByText("150 g Hähnchenbrust",{exact:true}).isVisible(),false);
    await recipe.getByRole("button",{name:"Hauptmahlzeit",exact:true}).click();
    await recipe.getByRole("combobox",{name:"Ernährungsstil"}).selectOption("plant");
    await recipe.getByRole("checkbox",{name:/Bis 20 Min/}).check();
    await recipe.getByRole("searchbox",{name:"Rezept oder Zutat suchen"}).fill("Erdnuss");
    assert.equal(await recipe.getByRole("status").innerText(),"1 Rezept");
    assert.equal(await recipe.getByRole("button",{name:/^Erdnuss-Soba/}).isVisible(),true);
    await recipe.getByRole("searchbox",{name:"Rezept oder Zutat suchen"}).fill("keine-zutat-123");
    assert.equal(await recipe.getByText(/^Keine Treffer/).isVisible(),true);
    await recipe.getByRole("button",{name:"Filter zurücksetzen"}).click();
    assert.equal(await recipe.getByRole("status").innerText(),"34 Rezepte");
    const after=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:"))));
    assert.deepEqual(after,before);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    await page.getByRole("link",{name:"Essen",exact:true}).click();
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
    await recipe.getByRole("button",{name:"Hauptmahlzeit",exact:true}).click();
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
    assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith("bodyquest-health:")))),before);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
    await context.close();
    console.log(`BodyQuest /health verified ${mode}: navigation, 34 recipes, accordion, pagination, combinable filters, no overflow, deep link/back, favorites isolation and preserved diary.`);
  }
} finally {
  await browser.close();
}
