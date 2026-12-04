import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// Fixture build only. Every URL except local Next and this synthetic origin is aborted.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3016";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,goal_primary:"kraft",limitations:"Nur lokaler Test"};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const localStorageKey="bodyquest-quest-week:"+uid;
const week=Array.from({length:7},(_,i)=>i===0?{kind:"other",time:"18:00",sport:"Nur lokaler Sportname"}:{kind:"flexible",time:"",sport:""});
const check={day:"2026-12-04",value:"ready"};
const onlineWeek=week.map((_,i)=>i===0?{kind:"football",time:"19:30"}:{kind:"flexible",time:""});
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

try {
  for(const [mode,device] of [["desktop",{}],["mobile",devices["Pixel 7"]]]) {
    const context=await browser.newContext(device);
    const calls=[];
    let offline=true;
    let remote={week:onlineWeek,revision:"33333333-0000-0000-0000-000000000003"};
    await context.addInitScript(({session,key,initial})=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(initial));
    },{session,key:localStorageKey,initial:{week,check}});
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname, method=req.method();
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(method==="OPTIONS") return route.fulfill({status:204,headers});
      if(p.endsWith("/bq_private_week_schedule_v1")) {
        calls.push({method,url,payload:req.postDataJSON()});
        assert.equal(url.searchParams.get("owner_id"),"eq."+uid);
        if(offline) return route.abort();
        if(method==="GET") return route.fulfill({status:200,headers,json:[remote]});
        if(method==="PATCH") {
          const payload=req.postDataJSON();
          assert.deepEqual(Object.keys(payload).sort(),["revision","week"]);
          assert.equal(payload.week.length,7);
          assert.equal(payload.week.every(slot=>JSON.stringify(Object.keys(slot))==='["kind","time"]'),true);
          assert.equal(url.searchParams.get("revision"),"eq."+remote.revision);
          remote={week:payload.week,revision:payload.revision};
          return route.fulfill({status:200,headers,json:remote});
        }
        if(method==="DELETE") {
          assert.equal(url.searchParams.get("revision"),"eq."+remote.revision);
          return route.fulfill({status:200,headers,json:{revision:remote.revision}});
        }
        throw new Error("Unexpected sync method "+method);
      }
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/quests#quest-week");
    const planner=page.locator("#quest-week");
    const panel=planner.locator("[data-bodyquest-week-sync-preview]");
    await planner.getByRole("heading",{name:"Deine Quest-Woche"}).waitFor();
    await planner.getByRole("listitem",{name:"Montag: Nur lokaler Sportname, 18:00"}).waitFor();
    assert.equal(calls.length,0);
    if(process.env.WEEK_SYNC_EXPECT_HIDDEN==="1") {
      assert.equal(await panel.count(),0);
      await planner.locator("summary").filter({hasText:"Sporttage und Erholung ändern"}).click();
      await planner.getByRole("combobox",{name:"Sport oder Erholung am Dienstag"}).selectOption("recovery");
      await planner.getByRole("button",{name:"Wochenplan speichern"}).click();
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).week[1].kind,localStorageKey),"recovery");
      assert.deepEqual(calls,[]);
      await context.close();
      console.log(`Quest-Woche ${mode}: Production gate hidden despite affirmative feature flag; local storage works without sync traffic.`);
      continue;
    }
    await panel.locator("summary").click();
    assert.equal(await panel.getByRole("button",{name:"Online-Plan prüfen"}).count(),0);
    const optIn=panel.getByRole("checkbox");
    await optIn.check();
    await page.waitForTimeout(100);
    assert.equal(calls.length,0);
    await panel.getByRole("button",{name:"Online-Plan prüfen"}).click();
    await panel.getByRole("status").filter({hasText:"gerade nicht verfügbar"}).waitFor();
    const offlineReads=calls.length;
    assert.ok(offlineReads>=1);
    assert.ok(calls.every(call=>call.method==="GET"&&call.payload===null));
    const readLocal=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),localStorageKey);
    assert.deepEqual(await readLocal(),{week,check});
    await planner.locator("summary").filter({hasText:"Sporttage und Erholung ändern"}).click();
    await planner.getByRole("combobox",{name:"Sport oder Erholung am Dienstag"}).selectOption("recovery");
    await planner.getByRole("button",{name:"Wochenplan speichern"}).click();
    assert.equal((await readLocal()).week[1].kind,"recovery");
    assert.equal(calls.length,offlineReads);

    offline=false;
    await panel.getByRole("button",{name:"Online-Plan prüfen"}).click();
    await panel.getByRole("list",{name:"Online-Plan als Vorschau"}).waitFor();
    assert.equal((await readLocal()).week[0].sport,"Nur lokaler Sportname");
    await panel.getByRole("button",{name:"Online-Plan hier übernehmen"}).click();
    assert.equal((await readLocal()).week[0].kind,"football");
    assert.equal((await readLocal()).week[0].time,"19:30");
    assert.equal((await readLocal()).week[0].sport,"");
    assert.deepEqual((await readLocal()).check,check);
    assert.equal(calls.length,offlineReads+1);

    await planner.locator("summary").filter({hasText:"Sporttage und Erholung ändern"}).click();
    await planner.getByRole("combobox",{name:"Sport oder Erholung am Dienstag"}).selectOption("other");
    await planner.getByRole("textbox",{name:"Andere Sportart am Dienstag"}).fill("Nur hier, kein Upload");
    await planner.getByRole("button",{name:"Wochenplan speichern"}).click();
    assert.equal(calls.length,offlineReads+1);
    await panel.getByRole("button",{name:"Online-Plan durch Browserplan ersetzen"}).click();
    await panel.getByRole("status").filter({hasText:"online gespeichert"}).waitFor();
    assert.equal(calls.length,offlineReads+2);
    assert.ok(!JSON.stringify(calls[offlineReads+1].payload).includes("Nur hier"));
    assert.deepEqual(calls[offlineReads+1].payload.week[1],{kind:"other",time:""});

    await panel.getByRole("button",{name:"Online-Kopie löschen…"}).click();
    assert.equal(calls.length,offlineReads+2);
    await panel.getByRole("button",{name:"Online-Plan jetzt löschen"}).click();
    await panel.getByRole("status").filter({hasText:"wurde gelöscht"}).waitFor();
    assert.equal(calls.length,offlineReads+3);
    assert.equal((await readLocal()).week[1].sport,"Nur hier, kein Upload");
    assert.deepEqual((await readLocal()).check,check);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await context.close();
    console.log(`Quest-Woche ${mode}: local fallback, explicit opt-in/check/import/update/delete, projection, preserved readiness, no real network.`);
  }
} finally { await browser.close(); }
