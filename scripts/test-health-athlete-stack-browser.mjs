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
    await context.addInitScript(s=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      localStorage.setItem("bodyquest-health:2026-12-06",JSON.stringify({meals:[{id:"sample",type:"Frühstück",name:"Test-Mahlzeit",amount:"100 g",kcal:509.5,protein:23.5,carbs:25.8,fat:34.5}]}));
    },session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:[]});
    });
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));


    await page.goto(origin+"/health#health-supplements");
    const panel=page.locator("[data-bodyquest-food-supplements]:visible");
    await panel.locator(":scope > summary").click();
    const search=panel.getByLabel("Supplement suchen",{exact:true});
    await search.fill("Athlet Stack Men 210");
    await panel.getByLabel("Anzahl eingenommener Kapseln").fill("1");
    await panel.locator("[data-bodyquest-micro-preview]").getByText("30 mg",{exact:true}).waitFor();
    await panel.getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await search.fill("Athlet Stack Women Pulver");
    await panel.locator("[data-bodyquest-supplement-catalog]").getByLabel("Verwendete Gramm",{exact:true}).fill("6,5");
    await panel.locator("[data-bodyquest-micro-preview]").getByText("105 mg",{exact:true}).waitFor();
    await panel.getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    const totals=page.locator("[data-bodyquest-supplement-micro-day]:visible");
    await totals.locator(":scope > summary").click();
    await totals.getByText("135 mg",{exact:true}).waitFor();
    await panel.getByText(/390 g · 6,5 g/).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Athlete Stack ${mode}: distinct packs, grams and capsules, day micros, no external traffic.`);
  }
} finally { await browser.close(); }
