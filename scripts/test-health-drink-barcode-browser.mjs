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
      if(url.origin==="https://world.openfoodfacts.org"){
        assert.equal(req.method(),"GET");
        assert.ok(!req.headers()["authorization"]);
        assert.ok(!req.headers()["cookie"]);
        assert.ok(!req.headers()["referer"]);
        const code=url.pathname.split("/").at(-1);
        assert.equal(url.pathname,"/api/v2/product/"+code);
        assert.equal(url.searchParams.get("cc"),"de");
        publicQueries.push(code);
        if(code==="5449000000996")return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},
          json:{status:1,code,product:{code,product_name_de:"Test-Cola",quantity:"330 ml",
            categories_tags:["en:beverages"],countries_tags:["en:germany","en:spain"],nutrition_data_per:"100g",
            nutriments:{"energy-kcal_100g":44,fat_100g:0,carbohydrates_100g:10.9,proteins_100g:0,sugars_100g:10.9}}}});

        return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},
          json:{status:1,code,product:{code,product_name_de:"Test-Fassbrause",brands:"Testmarke",
          categories_tags:["en:beverages"],countries_tags:["en:germany"],nutrition_data_per:"100ml",
          nutriments:{"energy-kcal_100g":32,fat_100g:0,carbohydrates_100g:8,proteins_100g:0.1,proteins_modifier:"<",sugars_100g:7}}}});
      }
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



    await page.goto(origin+"/health#health-water");
    const diary=page.locator("[data-bodyquest-drink-diary]");
    await diary.getByText("Anderes Getränk eintragen",{exact:true}).click();
    await diary.getByText("Weitere Marken und Sorten online suchen",{exact:true}).click();
    const online=diary.locator('[data-bodyquest-product-web-search="drinks"]');
    const barcode=online.getByLabel("Strichcode (EAN/GTIN)",{exact:true});
    const lookup=online.getByRole("button",{name:"Getränk per Strichcode suchen",exact:true});
    await barcode.fill("4008287943345");
    assert.equal(await lookup.isDisabled(),true);
    await barcode.fill("4 008287 943344");
    assert.deepEqual(publicQueries,[]);
    await lookup.click();
    const transfer=online.getByRole("button",{name:"Geprüfte Angaben übernehmen",exact:true});
    await transfer.waitFor();
    await online.getByText(/Eiweiß < 0,1 g/).waitFor();
    assert.equal(await transfer.isDisabled(),true);
    await online.getByRole("checkbox").check();
    await transfer.click();
    await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("250");
    await diary.getByText(/Für deine Portion: 80 kcal.*≤ ?0,25 g Eiweiß/).waitFor();
    await diary.getByRole("button",{name:"Getränk hinzufügen",exact:true}).click();
    await diary.getByText("Getränke am gewählten Tag (1)",{exact:true}).click();
    assert.equal(await diary.getByRole("link",{name:"Open Food Facts · Quelle"}).getAttribute("href"),"https://de.openfoodfacts.org/produkt/4008287943344");
    await diary.getByText(/80 kcal.*≤ ?0,25 g Eiweiß/).last().waitFor();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:10+01:00"));
    await barcode.fill("5449000000996");
    await lookup.click();
    await online.locator("[data-bodyquest-drink-basis-conflict]").waitFor();
    assert.equal(await transfer.count(),0);
    await online.getByRole("button",{name:"Produktname zur manuellen Eingabe übernehmen"}).click();
    assert.equal(await diary.getByRole("textbox",{name:"Getränkename"}).inputValue(),"Test-Cola");
    assert.deepEqual(publicQueries,["4008287943344","5449000000996"]);
    assert.deepEqual(external,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await context.close();
    console.log(`Barcode ${mode}: check digit, exact match, no implicit traffic, confirm and persist source.`);
  }
} finally { await browser.close(); }
