import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// All auth/access and history responses are local fixtures; no real user, XP or workout writes.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018";
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) throw new Error("Run only against the local fixture build.");
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

async function run(label,device,locked=false){
  const context=await browser.newContext({...device,locale:"de-DE",reducedMotion:"reduce"});
  const writes=[];
  try {
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!p.endsWith("/arena_has_access")) writes.push(p);
      const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:locked?7:2};
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/arena_has_access")?!locked:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/arena");
    const categories=page.getByRole("group",{name:"Arena-Kategorien"});
    const cardio=categories.getByRole("button",{name:"Cardio",exact:true});
    const gym=categories.getByRole("button",{name:"Gym",exact:true});
    await cardio.click();
    const card=page.getByRole("region",{name:"Cardio-Timer",exact:true});
    const timer=card.getByRole("timer",{name:"Verbleibende Zeit"});
    const progress=card.getByRole("progressbar");
    const start=card.getByRole("button",{name:"Cardio starten",exact:true});
    const pause=card.getByRole("button",{name:"Pausieren",exact:true});
    const reset=card.getByRole("button",{name:"Timer zurücksetzen"});
    const duration=card.getByRole("button",{name:"5 Min.",exact:true});
    await start.waitFor();
    assert.equal((await timer.textContent())?.trim(),"10:00");
    assert.equal(await reset.isDisabled(),true);
    await duration.click();
    assert.equal(await duration.getAttribute("aria-pressed"),"true");
    assert.equal((await timer.textContent())?.trim(),"5:00");

    const tick=Date.now();
    await page.clock.install({time:tick});
    await page.clock.pauseAt(tick+1000);
    await start.click();
    await pause.waitFor();
    assert.equal(await duration.isDisabled(),true);
    await page.clock.runFor(2000);
    await card.getByText("4:58",{exact:true}).waitFor();
    await gym.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await gym.getAttribute("aria-pressed"),"true");
    await card.waitFor({state:"detached",timeout:5000});
    await page.clock.fastForward(3000);
    await cardio.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await cardio.getAttribute("aria-pressed"),"true");
    await pause.waitFor();
    await card.getByText("4:55",{exact:true}).waitFor();
    assert.equal(await duration.getAttribute("aria-pressed"),"true");
    await pause.click();
    await card.getByText("Pausiert.",{exact:true}).waitFor();
    await gym.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await gym.getAttribute("aria-pressed"),"true");
    await card.waitFor({state:"detached",timeout:5000});
    await page.clock.fastForward(10000);
    await cardio.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await cardio.getAttribute("aria-pressed"),"true");
    await card.getByText("Pausiert.",{exact:true}).waitFor();
    assert.equal((await timer.textContent())?.trim(),"4:55");

    if(label==="mobile") {
      const expected = {
        en:["Cardio timer","Resume"], tr:["Kardiyo zamanlayıcısı","Devam et"], ar:["مؤقّت الكارديو","متابعة"],
        fr:["Minuteur cardio","Reprendre"], es:["Temporizador de cardio","Reanudar"], it:["Timer cardio","Riprendi"],
        pl:["Minutnik cardio","Wznów"], uk:["Таймер кардіо","Продовжити"], ru:["Таймер кардио","Продолжить"],
        de:["Cardio-Timer","Fortsetzen"]
      };
      for(const [language,[title,resume]] of Object.entries(expected)) {
        await page.evaluate(language=>{
          localStorage.setItem("bodyquest.locale",language);
          dispatchEvent(new Event("bodyquest:locale"));
        },language);
        const area=page.getByRole("region",{name:title,exact:true});
        await area.getByRole("button",{name:resume,exact:true}).waitFor();
        assert.equal(await area.getAttribute("lang"),language);
        assert.equal(await area.getAttribute("dir"),language==="ar"?"rtl":"ltr");
        assert.equal((await area.getByRole("timer").textContent())?.trim(),language==="ar"?"٤:٥٥":"4:55");
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      }
    }

    await card.getByRole("button",{name:"Fortsetzen",exact:true}).click();
    await gym.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await gym.getAttribute("aria-pressed"),"true");
    await card.waitFor({state:"detached",timeout:5000});
    await page.clock.fastForward(300000);
    await cardio.press("Enter");
    await page.clock.runFor(20);
    assert.equal(await cardio.getAttribute("aria-pressed"),"true");
    await card.getByText("0:00",{exact:true}).waitFor();
    assert.equal(await progress.getAttribute("aria-valuenow"),"100");
    await card.getByRole("button",{name:"Neu starten",exact:true}).click();
    await pause.waitFor();
    assert.equal((await timer.textContent())?.trim(),"5:00");
    await reset.click();
    await start.waitFor();
    assert.equal(await progress.getAttribute("aria-valuenow"),"0");
    assert.equal((await timer.textContent())?.trim(),"5:00");

    const add=page.getByRole("button",{name:"+ Zum Workout",exact:true}).first();
    await add.waitFor();
    if(locked){
      assert.equal(await add.isDisabled(),true);
    }else{
      await add.click();
      await page.getByRole("heading",{name:"Mein Workout (1 Übungen)",exact:true}).waitFor();
      await page.getByRole("button",{name:"Workout starten",exact:true}).click();
      await page.getByRole("heading",{name:"Aktives Workout",exact:true}).waitFor();
      assert.equal(await card.count(),0);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    assert.deepEqual(writes,[]);
    console.log("Cardio flow passed:",label,"duration, category changes while running, paused and finished, restart, reset and workout gate; zero API writes.");
  }finally{await context.close();}
}
try{
  await run("desktop",{viewport:{width:1280,height:840}});
  await run("mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}});
  await run("locked access",{viewport:{width:1280,height:840}},true);
}finally{await browser.close();}
