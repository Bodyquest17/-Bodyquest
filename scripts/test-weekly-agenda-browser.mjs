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
    const context=await browser.newContext({...opts,locale:"de-DE",timezoneId:name==="mobile"?"America/New_York":"Europe/Berlin"});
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
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({week:[{kind:"other",sport:"Padel",time:"19:00",more:[{kind:"strength",time:"08:00"}]},{kind:"recovery"},{kind:"boxing"}]}));
      },uid);
      await page.goto(origin+"/quests#quest-week");
      const planner=page.locator("[data-bodyquest-week-multiple-sports]");
      await planner.locator("[data-bodyquest-week-next-start]").getByText(/Heute · 19:00 Uhr · Padel/).waitFor();
      const agenda=planner.locator("[data-bodyquest-week-agenda]");
      await agenda.getByText("Wochenübersicht · 3 Einheiten",{exact:true}).click();
      const whole=agenda.getByRole("list",{name:"Alle geplanten Einheiten der Woche"});
      assert.equal(await whole.locator(":scope > li").count(),3);
      assert.equal(await whole.locator(":scope > li[aria-current=date]").count(),1);
      const monday=whole.locator(":scope > li").first();
      assert.deepEqual((await monday.getByRole("list").locator(":scope > li").allTextContents()).map(s=>s.trim()),["08:00 UhrKrafttraining","19:00 UhrPadel"]);
      await whole.getByText("Ruhetag",{exact:true}).waitFor();
      await whole.getByText("Boxen",{exact:true}).waitFor();
      await whole.getByText("Ohne Uhrzeit",{exact:true}).waitFor();
      await agenda.getByRole("button",{name:"Mittwoch im Wochenplan bearbeiten",exact:true}).click();
      await planner.getByLabel("Sport oder Erholung am Mittwoch",{exact:true}).waitFor();
      await page.waitForFunction(()=>document.activeElement?.closest("fieldset")?.id==="quest-week-editor-day-2");
      assert.deepEqual(writes,[]);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      console.log("Weekly agenda "+name+": grouped ordered times, rest and untimed entries, edit shortcut, no account writes.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
