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
    const macros=page.locator("[data-bodyquest-macro-overview]");
    const nutrient=key=>macros.locator(`[data-bodyquest-nutrient="${key}"]`);
    await nutrient("protein").getByText("23,5 g",{exact:true}).waitFor();
    await nutrient("protein").getByText("Kein Ziel gesetzt",{exact:true}).waitFor();
    await nutrient("kcal").getByText("1.490,5 kcal offen",{exact:true}).waitFor();

    await macros.getByText("Makroziele bearbeiten",{exact:true}).click();
    await macros.getByRole("button",{name:"Beispiel aus Kalorienziel berechnen"}).click();
    const allocation=macros.locator("[data-bodyquest-macro-allocation]");
    const save=macros.getByRole("button",{name:"Makroziele speichern",exact:true});
    const protein=macros.getByLabel("Eiweiß (%)",{exact:true});
    const carbs=macros.getByLabel("Kohlenhydrate (%)",{exact:true});
    const fat=macros.getByLabel("Fett (%)",{exact:true});
    assert.equal(await protein.inputValue(),"20");
    assert.equal(await carbs.inputValue(),"50");
    await allocation.filter({hasText:/100 % verteilt/}).waitFor();
    await protein.fill("30");
    await allocation.filter({hasText:/110 %.*10 Prozentpunkte zu viel/}).waitFor();
    assert.equal(await save.isDisabled(),true);
    await carbs.fill("40");
    await fat.fill("10,00");
    await allocation.filter({hasText:/80 % verteilt · 1.600 kcal · 400 kcal noch unverplant/}).waitFor();
    await macros.getByText("150 g · 600 kcal",{exact:true}).waitFor();
    await nutrient("protein").getByText("Kein Ziel gesetzt",{exact:true}).waitFor();
    await save.click();
    await nutrient("fat").getByText("12,3 g über Ziel",{exact:true}).waitFor();
    await nutrient("protein").getByText("Ziel 150 g",{exact:true}).waitFor();
    await macros.getByRole("button",{name:"Gramm",exact:true}).click();
    assert.equal(await macros.getByLabel("Eiweiß (g)",{exact:true}).inputValue(),"150");
    await macros.getByText(/Aus den Grammzielen: ca. 1.599,8 kcal/).waitFor();
    await macros.getByRole("button",{name:"Prozent",exact:true}).click();
    assert.equal(await protein.inputValue(),"30");
    profile.calorie_target=2400;
    await page.reload();
    await nutrient("protein").getByText("Ziel 180 g",{exact:true}).waitFor();
    profile.calorie_target=2000;
    await page.reload();
    await nutrient("protein").getByText("Ziel 150 g",{exact:true}).waitFor();


    const complements=page.locator("[data-bodyquest-food-supplements]");
    assert.equal(await complements.count(),1,"one supplement form after goals update");
    await complements.locator("summary").click();
    await complements.getByLabel("Produktname",{exact:true}).fill("Fixture IsoClear");
    await complements.getByLabel("Verwendete Gramm",{exact:true}).fill("25");
    await complements.getByLabel("Kalorien (kcal)",{exact:true}).fill("360");
    await complements.getByLabel("Eiweiß (g)",{exact:true}).fill("80");
    await complements.getByLabel("Kohlenhydrate (g)",{exact:true}).fill("5,5");
    await complements.getByLabel("Fett (g)",{exact:true}).fill("1");
    await complements.getByText(/Für deine Menge: 90 kcal/).waitFor();
    await nutrient("protein").getByText("23,5 g",{exact:true}).waitFor();
    await complements.getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await nutrient("protein").getByText("43,5 g",{exact:true}).waitFor();
    await nutrient("protein").getByText("106,5 g offen",{exact:true}).waitFor();
    await nutrient("carbs").getByText("27,2 g",{exact:true}).waitFor();
    await nutrient("kcal").getByText("599,5 kcal",{exact:true}).waitFor();
    await page.reload();
    await nutrient("protein").getByText("43,5 g",{exact:true}).waitFor();
    const day=page.locator("[data-bodyquest-health-diary]");
    await day.locator("summary").click();
    await day.getByRole("button",{name:"Vorheriger Tag",exact:true}).click();
    await nutrient("protein").getByText("0 g",{exact:true}).waitFor();
    await day.getByRole("button",{name:"Zu heute",exact:true}).click();
    await nutrient("protein").getByText("43,5 g",{exact:true}).waitFor();
    await complements.locator("summary").click();
    await complements.getByRole("button",{name:"Fixture IsoClear aus Ernährung löschen",exact:true}).click();
    await nutrient("protein").getByText("23,5 g",{exact:true}).waitFor();

    await page.getByRole("link",{name:"Kalorien",exact:true}).click();
    await page.getByRole("heading",{name:"Kaloriencoach",exact:true}).waitFor();
    await page.getByText("Ziel 2.000 − erfasst 509,5 + Zusatzschritte 0 kcal",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Health macros ${mode}: editable percent splits, 100% limit, energy preview and target refresh, supplement totals, per-day reload and delete, existing calorie coach, no external requests.`);
  }
} finally { await browser.close(); }
