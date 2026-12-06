import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    const publicQueries=[];
    await context.addInitScript(s=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      localStorage.setItem("bodyquest-health:2026-12-06",JSON.stringify({meals:[{id:"sample",type:"Frühstück",name:"Test-Mahlzeit",amount:"100 g",kcal:509.5,protein:23.5,carbs:25.8,fat:34.5}]}));
    },session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin==="https://search.openfoodfacts.org"){
        assert.equal(req.method(),"GET");
        const query=url.searchParams.get("q");
        publicQueries.push(query);
        assert.equal(url.pathname,"/search");
        assert.ok(!req.headers()["authorization"]);
        assert.ok(!req.headers()["cookie"]);
        assert.ok(!req.headers()["referer"]);
        const groups=query.includes("en:beverages")?["en:beverages"]:["en:dietary-supplements"];
        return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},json:{page:1,page_count:1,hits:[
          {code:"1234567890123",product_name:groups[0]==="en:beverages"?"Online-Fassbrause":"Test-Mikronährstoff",brands:["xx:Beispiel"],categories:groups,countries:["en:germany"],nutrition_data_per:"100ml",
            nutriments:{"energy-kcal_100g":32,fat_100g:0,carbohydrates_100g:8,proteins_100g:0,sugars_100g:7}},
          {code:"1234567890124",product_name:"Nur teilweise",categories:groups,countries:["en:germany"],nutrition_data_per:"100ml",nutriments:{"energy-kcal_100g":10}},
        ]}});
      }
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:[]});
    });
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));


    await page.goto(origin+"/health#health-lexicon");
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Gaffels Fassbrause Zitrone");
    const result=page.getByRole("link",{name:"Gaffels Fassbrause Zitrone",exact:true});
    await result.click();
    assert.equal(new URL(page.url()).hash,"#health-water");
    const diary=page.locator("[data-bodyquest-drink-diary]");
    const query=diary.getByLabel("Getränk suchen",{exact:true});
    await diary.getByText("Übernommen: Gaffels Fassbrause Zitrone",{exact:true}).waitFor();
    await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("233");
    await diary.getByText(/Für deine Portion: 60,58 kcal · Eiweiß ≤ 0,24 g/).waitFor();
    await diary.getByText("Zucker, Salz und weitere Etikettwerte",{exact:true}).click();
    await diary.getByText("davon Zucker",{exact:true}).waitFor();
    assert.equal(publicQueries.length,0);
    for (const [pattern,name,article] of [
      ["Pepsi Max","Pepsi Zero Zucker (1,25 l)","7537010"],
      ["Pepsi Zero Kirsche","Pepsi Zero Zucker Cherry (1,25 l)","7591599"],
      ["Pepsi Zero Zitrone","Pepsi Zero Zucker Lemon (1,25 l)","9074005"],
    ]){
      await query.fill(pattern);
      await diary.getByLabel("Getränk auswählen",{exact:true}).selectOption(name);
      const source=await diary.getByRole("link",{name:"REWE-Packungsangabe pro 100 ml",exact:true}).getAttribute("href");
      assert.ok(source.endsWith("/"+article));
      await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("330");
      await diary.getByText(/Für deine Portion: 1,65 kcal/).waitFor();
    }
    assert.equal(publicQueries.length,0);
    await query.fill("Test Fassbrause");
    const online=diary.locator('[data-bodyquest-product-web-search="drinks"]');
    await online.locator(":scope > summary").click();
    assert.equal(publicQueries.length,0);
    await online.getByRole("button",{name:"Mit aktuellem Suchbegriff online suchen"}).click();
    const select=online.getByLabel("Online-Ergebnis auswählen",{exact:true});
    await select.selectOption("1234567890124");
    await online.getByText(/Diese Online-Angaben lassen sich nicht sicher übernehmen/).waitFor();
    await select.selectOption("1234567890123");
    const transfer=online.getByRole("button",{name:"Geprüfte Angaben übernehmen"});
    assert.equal(await transfer.isDisabled(),true);
    await online.getByRole("checkbox").check();
    await transfer.click();
    await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("250");
    await diary.getByText(/Für deine Portion: 80 kcal/).waitFor();
    await diary.getByRole("button",{name:"Getränk hinzufügen",exact:true}).click();
    const saved=diary.getByText("Getränke am gewählten Tag (1)",{exact:true});
    await saved.click();
    await diary.getByRole("link",{name:"Open Food Facts · Quelle",exact:true}).waitFor();
    assert.deepEqual(publicQueries,['"Test" AND "Fassbrause" AND countries:"en:germany" AND categories:"en:beverages"']);
    await page.goto(origin+"/health#health-supplements");
    const sup=page.locator("[data-bodyquest-food-supplements]:visible");
    await sup.locator(":scope > summary").click();
    const catalog=sup.locator("[data-bodyquest-supplement-catalog]");
    await catalog.getByText("Marke oder Produktart auswählen",{exact:true}).click();
    const brand=catalog.getByLabel("Supplement-Marke",{exact:true});
    await brand.selectOption("Centrum");
    await catalog.getByText(/Centrum .*Varianten/).first().waitFor();
    await brand.selectOption("");
    await catalog.getByLabel("Supplement suchen",{exact:true}).fill("Test Mikronährstoff");
    const supOnline=catalog.locator('[data-bodyquest-product-web-search="supplements"]');
    await supOnline.locator(":scope > summary").click();
    await supOnline.getByRole("button",{name:"Mit aktuellem Suchbegriff online suchen"}).click();
    await supOnline.getByLabel("Online-Ergebnis auswählen",{exact:true}).selectOption("1234567890123");
    await supOnline.getByRole("button",{name:"Produktname zur manuellen Eingabe übernehmen"}).click();
    assert.equal(await sup.getByLabel("Produktname",{exact:true}).inputValue(),"Test-Mikronährstoff · Beispiel");
    assert.equal(await sup.getByRole("list",{name:"Eingetragene Supplements"}).count(),0);
    assert.deepEqual(external,[]);
    assert.equal(publicQueries.length,2);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await context.close();
    console.log(`Branded search ${mode}: local caps, confirm web label, source persistence, supplement manual fallback, no implicit network or save.`);
  }
} finally { await browser.close(); }
