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

    await page.goto(origin+"/health#health-food");
    const panel=()=>page.locator("[data-bodyquest-food-supplements]:visible");
    const totals=()=>page.locator("[data-bodyquest-supplement-micro-day]:visible");
    await panel().locator(":scope > summary").click();
    const search=panel().getByLabel("Supplement suchen",{exact:true});
    await search.fill("esn magnesiumbisglycinat");
    await panel().getByLabel("Anzahl eingenommener Kapseln").fill("1");
    await panel().locator("[data-bodyquest-micro-preview]").getByText("97 mg",{exact:true}).waitFor();
    await panel().getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await search.fill("mivolis a z komplett");
    await panel().getByRole("button",{name:/^Mivolis A-Z Komplett ·/}).click();
    await panel().getByLabel("Anzahl eingenommener Tabletten").fill("0,5");
    await panel().getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await totals().locator(":scope > summary").click();
    await totals().getByText("147 mg",{exact:true}).waitFor();
    await totals().getByText("1,25 µg",{exact:true}).waitFor();
    const consumed=page.locator('[data-bodyquest-nutrient="kcal"]');
    await consumed.getByText("509,5 kcal",{exact:true}).waitFor();
    await page.getByRole("link",{name:"Supplements",exact:true}).click();
    await totals().locator(":scope > summary").click();
    await totals().getByText("147 mg",{exact:true}).waitFor();
    await panel().locator(":scope > summary").click();
    await panel().locator("[data-bodyquest-supplement-manual] > summary").click();
    await panel().getByLabel("Produktname",{exact:true}).fill("Eigenes Etikett");
    await panel().getByLabel("Werte vom Etikett",{exact:true}).selectOption("portions");
    await panel().getByLabel("Verwendete Portionen",{exact:true}).fill("1");
    await panel().getByText("Vitamine, Mineralstoffe und weitere Werte",{exact:true}).click();
    await panel().locator("[data-bodyquest-supplement-manual]").getByText("Spurenelemente",{exact:true}).click();
    await panel().getByLabel("Selen (µg)",{exact:true}).fill("50");
    await panel().locator("[data-bodyquest-supplement-manual]").getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await totals().getByText("62,5 µg",{exact:true}).waitFor();
    await page.reload();
    await totals().locator(":scope > summary").click();
    await totals().getByText("62,5 µg",{exact:true}).waitFor();
    await panel().locator(":scope > summary").click();
    await panel().getByRole("button",{name:/Eigenes Etikett aus Ernährung löschen/}).click();
    await totals().getByText("12,5 µg",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Supplement micros ${mode}: label basis, sums, manual values, refresh, remove, no writes, no external traffic.`);
  }
} finally { await browser.close(); }
