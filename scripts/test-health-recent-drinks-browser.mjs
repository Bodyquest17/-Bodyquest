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
    const older={id:"known-existing",name:"Test-Fassbrause",ml:250,nutrition:{kcal:80,protein:0.25,carbs:20,fat:0},
      upper:["protein"],sourceCode:"4008287943344"};
    const future={...older,id:"tomorrow",name:"Morgen"};
    const other={...older,id:"other",name:"Anderes Konto"};
    await context.addInitScript(({uid,older,future,other})=>{
      const prefix="bodyquest-drinks:v1:";
      localStorage.setItem(prefix+uid+":2026-12-05",JSON.stringify([older]));
      localStorage.setItem(prefix+uid+":2026-12-07",JSON.stringify([future]));
      localStorage.setItem(prefix+"11111111-0000-0000-0000-000000000999:2026-12-05",JSON.stringify([other]));
    },{uid,older,future,other});
    const page=await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));




    await page.goto(origin+"/health#health-water");
    const diary=page.locator("[data-bodyquest-drink-diary]");
    const recent=diary.locator("[data-bodyquest-recent-drinks]");
    await recent.locator(":scope > summary").click();
    assert.equal(await recent.getByText("Morgen",{exact:false}).count(),0);
    assert.equal(await recent.getByText("Anderes Konto",{exact:false}).count(),0);
    const portion=recent.getByRole("button",{name:"Test-Fassbrause · 250 ml",exact:true});
    await portion.click();
    await recent.getByText(/80 kcal · Eiweiß ≤ 0,25 g/).waitFor();
    assert.equal(await diary.getByText("Getränke am gewählten Tag (1)",{exact:true}).count(),0);
    await recent.getByRole("button",{name:"Abbrechen",exact:true}).click();
    assert.equal(await recent.getByRole("button",{name:"Dieselbe Portion eintragen"}).count(),0);
    await portion.click();
    await recent.getByRole("button",{name:"Dieselbe Portion eintragen"}).click();
    await diary.getByText("Getränke am gewählten Tag (1)",{exact:true}).click();
    assert.equal(await diary.getByRole("link",{name:"Open Food Facts · Quelle"}).getAttribute("href"),"https://de.openfoodfacts.org/produkt/4008287943344");
    const key="bodyquest-drinks:v1:"+uid+":2026-12-06";
    const records=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    assert.equal(records.length,1);
    assert.notEqual(records[0].id,older.id);
    assert.deepEqual({...records[0],id:older.id},older);
    assert.deepEqual(external,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await context.close();
    console.log(`Recent drinks ${mode}: last exact portion, explicit confirmation, original source, account/day isolation, no external traffic.`);
  }
} finally { await browser.close(); }
