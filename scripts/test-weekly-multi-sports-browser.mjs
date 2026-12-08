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
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({week:[{kind:"other",sport:"Padel",time:"19:00"},{kind:"recovery"}]}));
      },uid);
      await page.goto(origin+"/quests#quest-week");
      const planner=page.locator("[data-bodyquest-week-multiple-sports]");
      await planner.getByText("Heute: Montag · Padel um 19:00",{exact:true}).waitFor();
      await planner.getByText("Sporttage und Erholung ändern",{exact:true}).click();
      const monday=planner.getByRole("group",{name:"Montag",exact:true});
      const add=monday.getByRole("button",{name:"Einheit am Montag hinzufügen",exact:true});
      await add.click();
      const extra=monday.getByLabel("Sportart für Einheit 2 am Montag",{exact:true});
      await planner.getByRole("button",{name:"Wochenplan speichern",exact:true}).click();
      await monday.getByRole("alert").waitFor();
      assert.equal(await monday.getByRole("alert").innerText(),"Wähle eine Sportart oder entferne diese leere Einheit.");
      assert.equal(await extra.evaluate(el=>el===document.activeElement),true);
      assert.equal(await extra.getAttribute("aria-invalid"),"true");
      assert.equal(await planner.getByText("Heute: Montag · Padel um 19:00",{exact:true}).isVisible(),true);
      await extra.selectOption("strength");
      assert.equal(await monday.getByRole("alert").count(),0);
      await monday.getByLabel("Uhrzeit für Einheit 2 am Montag",{exact:true}).fill("08:00");
      await add.click();
      await monday.getByLabel("Sportart für Einheit 3 am Montag",{exact:true}).selectOption("boxing");
      const save=planner.getByRole("button",{name:"Wochenplan speichern",exact:true});
      const original=await page.evaluate(uid=>localStorage.getItem("bodyquest-quest-week:"+uid),uid);
      await page.evaluate(uid=>{
        const setItem=Storage.prototype.setItem;
        Storage.prototype.setItem=function(key,value){
          if(key==="bodyquest-quest-week:"+uid && document.documentElement.hasAttribute("data-fixture-quota")) throw new DOMException("Test quota","QuotaExceededError");
          return setItem.call(this,key,value);
        };
        document.documentElement.setAttribute("data-fixture-quota","");
      },uid);
      await save.click();
      await planner.getByText(/^Nicht gespeichert\. Der bisherige Stand bleibt/).waitFor();
      assert.equal(await planner.getByText("Heute: Montag · Padel um 19:00",{exact:true}).isVisible(),true);
      assert.equal(await monday.getByLabel("Sportart für Einheit 3 am Montag",{exact:true}).inputValue(),"boxing");
      assert.equal(await save.isVisible(),true);
      assert.equal(await page.evaluate(uid=>localStorage.getItem("bodyquest-quest-week:"+uid),uid),original);
      await page.evaluate(()=>document.documentElement.removeAttribute("data-fixture-quota"));
      await save.click();
      await planner.getByText("Heute: Montag · Krafttraining um 08:00 · Padel um 19:00 · Boxen",{exact:true}).waitFor();
      const controls=planner.getByRole("list",{name:"Deine Sportwoche"});
      await controls.getByRole("button",{name:"Dienstag: Erholung",exact:true}).click();
      await planner.getByText("Dienstag · Erholung",{exact:true}).waitFor();
      await page.reload();
      await planner.getByText("Heute: Montag · Krafttraining um 08:00 · Padel um 19:00 · Boxen",{exact:true}).waitFor();
      await planner.getByText("Sporttage und Erholung ändern",{exact:true}).click();
      await monday.getByRole("button",{name:"Einheit 3 am Montag entfernen",exact:true}).click();
      await save.click();
      await planner.getByText("Heute: Montag · Krafttraining um 08:00 · Padel um 19:00",{exact:true}).waitFor();
      const saved=await page.evaluate(uid=>JSON.parse(localStorage.getItem("bodyquest-quest-week:"+uid)),uid);
      assert.equal(saved.week[0].kind,"other");
      assert.deepEqual(saved.week[0].more,[{kind:"strength",time:"08:00",sport:""}]);
      assert.equal(saved.week[1].kind,"recovery");
      assert.deepEqual(writes,[]);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      console.log("Multiple weekly sports "+name+": add and remove without replacing, legacy plan preserved, sorted times, view other days, no writes.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
