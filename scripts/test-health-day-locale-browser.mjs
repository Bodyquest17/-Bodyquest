import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    await context.addInitScript(s=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      localStorage.setItem("bodyquest-health:2026-12-05",JSON.stringify({steps:1250,waterMl:1500,sleepMinutes:455}));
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
    await page.goto(origin+"/health");
    const diary=page.locator("[data-bodyquest-health-diary]");
    const date=diary.locator('input[type="date"]');
    await diary.locator("summary").click();
    assert.equal(await date.inputValue(),"2026-12-06");
    assert.equal(await diary.getByRole("button",{name:"Nächster Tag",exact:true}).isDisabled(),true);
    await diary.getByRole("button",{name:"Vorheriger Tag",exact:true}).click();
    assert.equal(await date.inputValue(),"2026-12-05");

    const settings=await context.newPage();
    await settings.goto(origin+"/profil");
    const selector=settings.getByRole("combobox").filter({has:settings.locator('option[value="uk"]')});
    await selector.waitFor();
    const locales={
      en:["Diary","Previous day","Next day","Go to today","Your day at a glance"],
      tr:["Günlük","Önceki gün","Sonraki gün","Bugüne dön","Gününe kısa bakış"],
      ar:["اليوميات","اليوم السابق","اليوم التالي","العودة إلى اليوم","ملخّص يومك"],
      fr:["Journal","Jour précédent","Jour suivant","Revenir à aujourd’hui","Ta journée en bref"],
      es:["Diario","Día anterior","Día siguiente","Volver a hoy","Tu día de un vistazo"],
      it:["Diario","Giorno precedente","Giorno successivo","Torna a oggi","La tua giornata in breve"],
      pl:["Dziennik","Poprzedni dzień","Następny dzień","Wróć do dzisiaj","Twój dzień w skrócie"],
      uk:["Щоденник","Попередній день","Наступний день","До сьогодні","Твій день коротко"],
      ru:["Дневник","Предыдущий день","Следующий день","К сегодняшнему дню","Твой день вкратце"],
      de:["Tagebuch","Vorheriger Tag","Nächster Tag","Zu heute","Dein Tag im Überblick"]
    };
    for(const [code,[name,prev,next,today,overview]] of Object.entries(locales)){
      await selector.selectOption(code);
      await page.getByRole("heading",{name:overview,exact:true}).waitFor();
      assert.equal(await diary.getAttribute("lang"),code);
      assert.equal(await diary.getAttribute("dir"),code==="ar"?"rtl":"ltr");
      assert.ok((await diary.locator("summary").innerText()).startsWith(name+" · "));
      const expected=await page.evaluate(l=>new Date("2026-12-05T12:00:00").toLocaleDateString(l+"-u-ca-gregory",{weekday:"short",day:"numeric",month:"short"}),code);
      assert.equal(await diary.locator("time").innerText(),expected);
      assert.equal(await date.inputValue(),"2026-12-05");
      assert.equal(await diary.getByRole("button",{name:prev,exact:true}).isEnabled(),true);
      assert.equal(await diary.getByRole("button",{name:next,exact:true}).isEnabled(),true);
      assert.equal(await diary.getByRole("button",{name:today,exact:true}).isEnabled(),true);
      const n=await page.evaluate(l=>new Intl.NumberFormat(l).format(1250),code);
      assert.equal(await page.locator('#health-overview a[href="#health-steps"] bdi').innerText(),n);
      assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    }
    await diary.getByRole("button",{name:"Zu heute",exact:true}).click();
    assert.equal(await date.inputValue(),"2026-12-06");
    assert.equal(await diary.getByRole("button",{name:"Nächster Tag",exact:true}).isDisabled(),true);
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Health diary ${mode}: all 10 languages, RTL, saved day, localized date and steps, no external requests.`);
  }
} finally { await browser.close(); }
