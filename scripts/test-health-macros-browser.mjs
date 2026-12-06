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
      localStorage.setItem("bodyquest-supplement-labels:v1:other-user",JSON.stringify([{name:"Other Account Brand",mode:"grams",label:{kcal:"4",protein:"1",carbs:"0",fat:"0"}}]));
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
    assert.equal(await macros.getByLabel("Eiweiß (g)",{exact:true}).inputValue(),"100");
    assert.equal(await macros.getByLabel("Kohlenhydrate (g)",{exact:true}).inputValue(),"250");
    await macros.getByLabel("Fett (g)",{exact:true}).fill("30");
    await macros.getByRole("button",{name:"Makroziele speichern",exact:true}).click();
    await nutrient("fat").getByText("4,5 g über Ziel",{exact:true}).waitFor();

    const complements=page.locator("[data-bodyquest-food-supplements]");
    assert.equal(await complements.count(),1,"one supplement form after goals update");
    await complements.locator("summary").click();
    assert.equal(await complements.getByRole("combobox",{name:/Gemerktes Etikett/}).count(),0);
    const optIn=complements.getByRole("checkbox",{name:/Etikett auf diesem Gerät merken/});
    assert.equal(await optIn.isChecked(),false);
    await optIn.check();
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
    await nutrient("protein").getByText("56,5 g offen",{exact:true}).waitFor();
    await nutrient("carbs").getByText("27,2 g",{exact:true}).waitFor();
    await nutrient("kcal").getByText("599,5 kcal",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("bodyquest-supplement-labels:v1:11111111-0000-0000-0000-000000000001")??"[]")[0]?.name),"Fixture IsoClear");
    await page.reload();
    await nutrient("protein").getByText("43,5 g",{exact:true}).waitFor();
    const day=page.locator("[data-bodyquest-health-diary]");
    await day.locator("summary").click();
    await day.getByRole("button",{name:"Vorheriger Tag",exact:true}).click();
    await nutrient("protein").getByText("0 g",{exact:true}).waitFor();
    await complements.locator("summary").click();
    const remembered=complements.getByRole("combobox",{name:/Gemerktes Etikett/});
    await remembered.waitFor();
    assert.equal(await remembered.locator("option").allTextContents().then(x=>x.join("|")),"Produkt wählen|Fixture IsoClear · pro 100 g");
    await remembered.selectOption({label:"Fixture IsoClear · pro 100 g"});
    await complements.getByRole("button",{name:"Etikett übernehmen",exact:true}).click();
    assert.equal(await complements.getByLabel("Produktname",{exact:true}).inputValue(),"Fixture IsoClear");
    assert.equal(await complements.getByLabel("Verwendete Gramm",{exact:true}).inputValue(),"");
    await nutrient("protein").getByText("0 g",{exact:true}).waitFor();
    await complements.getByLabel("Verwendete Gramm",{exact:true}).fill("10");
    await complements.getByText(/Für deine Menge: 36 kcal/).waitFor();
    await nutrient("protein").getByText("0 g",{exact:true}).waitFor();
    await complements.getByRole("button",{name:"Zum Ernährungstagebuch hinzufügen",exact:true}).click();
    await nutrient("protein").getByText("8 g",{exact:true}).waitFor();
    await remembered.selectOption({label:"Fixture IsoClear · pro 100 g"});
    await complements.getByRole("button",{name:"Nicht mehr merken",exact:true}).click();
    assert.equal(await remembered.count(),0);
    await nutrient("protein").getByText("8 g",{exact:true}).waitFor();
    await day.getByRole("button",{name:"Zu heute",exact:true}).click();
    await nutrient("protein").getByText("43,5 g",{exact:true}).waitFor();
    await complements.locator("summary").click();
    assert.equal(await complements.getByRole("combobox",{name:/Gemerktes Etikett/}).count(),0);
    await complements.getByRole("button",{name:"Fixture IsoClear aus Ernährung löschen",exact:true}).click();
    await nutrient("protein").getByText("23,5 g",{exact:true}).waitFor();

    await page.getByRole("link",{name:"Kalorien",exact:true}).click();
    await page.getByRole("heading",{name:"Kaloriencoach",exact:true}).waitFor();
    await page.getByText("Ziel 2.000 − erfasst 509,5 + Zusatzschritte 0 kcal",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Health macros ${mode}: opt-in label reuse and removal, account isolation, right totals, goals, per-day reload and delete, existing calorie coach, no external requests.`);
  }
} finally { await browser.close(); }
