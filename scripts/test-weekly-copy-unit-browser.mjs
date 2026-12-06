import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3039";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:8,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+86400,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const writes=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&p!=="/rest/v1/rpc/get_today_missions") writes.push(p);
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:[];
      return route.fulfill({status:200,headers,json});
    });
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(9000);
      await page.clock.setFixedTime(new Date("2026-12-07T08:30:00+01:00"));
      await page.addInitScript(uid=>{
        const key="bodyquest-quest-week:"+uid;
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({week:[{kind:"other",sport:"Padel",time:"19:00"},{kind:"recovery"},{kind:"football",time:"18:00"}]}));
      },uid);
      await page.goto(origin+"/quests#quest-week");
      const planner=page.locator("[data-bodyquest-week-multiple-sports]");
      await planner.getByText("Heute: Montag · Padel um 19:00",{exact:true}).waitFor();
      await planner.getByText("Sporttage und Erholung ändern",{exact:true}).click();
      const monday=planner.getByRole("group",{name:"Montag",exact:true});
      const copy=monday.getByRole("button",{name:"Einheit 1 am Montag kopieren",exact:true});
      await copy.click();
      const helper=monday.locator("[data-bodyquest-week-copy-unit]");
      const target=helper.getByLabel("Auf welchen Tag kopieren?",{exact:true});
      assert.equal(await target.locator("option[value='1']").evaluate(option=>option.disabled),true);
      assert.equal(await target.locator("option[value='0']").count(),0);
      await target.selectOption("2");
      await helper.getByRole("button",{name:"Zum Tag hinzufügen",exact:true}).click();
      await monday.getByText(/Nach Mittwoch kopiert/).waitFor();
      const read=()=>page.evaluate(uid=>JSON.parse(localStorage.getItem("bodyquest-quest-week:"+uid)),uid);
      assert.equal((await read()).week[2].more,undefined);
      await copy.click();
      assert.equal(await target.locator("option[value='2']").evaluate(option=>option.disabled),true);
      await planner.getByRole("button",{name:"Wochenplan speichern",exact:true}).click();
      await page.reload();
      const dayPicker=planner.getByRole("list",{name:"Deine Sportwoche"});
      await dayPicker.getByRole("button",{name:"Mittwoch: Fußball um 18:00 · Padel um 19:00",exact:true}).click();
      await planner.getByText("Mittwoch · Fußball um 18:00 · Padel um 19:00",{exact:true}).waitFor();
      const saved=await read();
      assert.equal(saved.week[0].sport,"Padel");
      assert.equal(saved.week[1].kind,"recovery");
      assert.equal(saved.week[2].kind,"football");
      assert.deepEqual(saved.week[2].more,[{kind:"other",time:"19:00",sport:"Padel"}]);
      assert.deepEqual(writes,[]);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      console.log("Weekly unit copy "+name+": preserved original and target, blocked rest day and duplicate, draft then explicit save.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
