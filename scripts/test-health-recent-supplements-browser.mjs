import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const base="bodyquest-food-supplements:v1:";
const powder={id:"source-whey",name:"IsoClear Fresh Cherry",mode:"grams",amount:15.125,kcal:52.05,protein:11.85,carbs:0.66,fat:0.05,macroUpper:["fat"]};
const dose={id:"source-cap",name:"Athlete Stack Men · 60 Kapseln",mode:"portions",portionUnit:"capsule",amount:2,kcal:0,protein:0,carbs:0,fat:0,macroUnknown:true,micros:{magnesium:60,d:10}};
const active={id:"source-creatine",name:"Creapure",mode:"grams",amount:3.5,creatineGrams:3,kcal:0,protein:0,carbs:0,fat:0,macroUnknown:true};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    await context.addInitScript(({s,uid,base,powder,dose,active})=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      localStorage.setItem(base+uid+":2026-12-05",JSON.stringify([powder,dose,active]));
      localStorage.setItem(base+uid+":2026-12-04",JSON.stringify([{...powder,id:"older",amount:99}]));
      localStorage.setItem(base+uid+":2026-11-29",JSON.stringify([{...powder,id:"too-old",name:"Expired fixture"}]));
      localStorage.setItem(base+uid+":2026-12-07",JSON.stringify([{...powder,id:"future",name:"Future fixture"}]));
      localStorage.setItem(base+"other-account:2026-12-05",JSON.stringify([{...dose,id:"other",name:"Other private fixture"}]));
    },{s:session,uid,base,powder,dose,active});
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
    page.setDefaultTimeout(9000);
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));
    const daykey=base+uid+":2026-12-06";
    const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)||"[]"),daykey);
    await page.goto(origin+"/health#health-food");
    const diary=page.locator("[data-bodyquest-food-supplements]:visible");
    await diary.locator(":scope > summary").click();
    const recent=diary.locator("[data-bodyquest-recent-supplements]");
    await recent.locator("summary").click();
    await recent.getByRole("button",{name:"IsoClear Fresh Cherry · 15,125 g",exact:true}).click();
    assert.deepEqual(await saved(),[]);
    assert.equal(await recent.getByText(/Expired fixture|Future fixture|Other private fixture|99 g/).count(),0);
    const preview=recent.getByLabel("Supplement-Portion prüfen");
    await preview.getByText(/Fett ≤ 0,05 g/).waitFor();
    await preview.getByRole("button",{name:"Abbrechen",exact:true}).click();
    assert.deepEqual(await saved(),[]);
    await recent.getByRole("button",{name:"Athlete Stack Men · 60 Kapseln · 2 Kapseln",exact:true}).click();
    await preview.getByText("Keine Kalorien oder Makros deklariert",{exact:true}).waitFor();
    await preview.getByText("Magnesium",{exact:true}).waitFor();
    await preview.getByRole("button",{name:"Diese Portion erneut eintragen",exact:true}).click();
    await diary.getByRole("list",{name:"Eingetragene Supplements"}).getByText(/Athlete Stack Men/).waitFor();
    const [stored]=await saved();
    assert.notEqual(stored.id,dose.id);
    assert.deepEqual({...stored,id:dose.id},dose);
    await recent.getByRole("button",{name:"Creapure · 3,5 g",exact:true}).click();
    await preview.getByText("Davon Kreatin: 3 g",{exact:true}).waitFor();
    await preview.getByRole("button",{name:"Diese Portion erneut eintragen",exact:true}).click();
    const savedRows=await saved();
    assert.equal(savedRows.length,2);
    assert.deepEqual({...savedRows[1],id:active.id},active);
    await page.goto(origin+"/health#health-supplements");
    await page.locator("[data-bodyquest-food-supplements]:visible > summary").click();
    const alt=page.locator("[data-bodyquest-food-supplements]:visible [data-bodyquest-recent-supplements]");
    await alt.locator("summary").click();
    await alt.getByRole("button",{name:"Creapure · 3,5 g",exact:true}).waitFor();
    assert.deepEqual(external,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await context.close();
    console.log(`Recent supplements ${mode}: explicit repeat, exact amount, unknown/upper bounds, micros/creatine, scoped storage.`);
  }
} finally { await browser.close(); }
