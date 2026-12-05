import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3039";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:8,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
// Expected titles are independent of the site's text lookup.
const labels={de:"28-Tage-Quest",en:"28-day quest",tr:"28 günlük görev",ar:"مهمة ٢٨ يومًا",fr:"Quête de 28 jours",
  es:"Reto de 28 días",it:"Sfida di 28 giorni",pl:"Wyzwanie 28 dni",uk:"Завдання на 28 днів",ru:"Квест на 28 дней"};
try {
  const context=await browser.newContext({...devices["Pixel 7"],viewport:{width:320,height:780},reducedMotion:"reduce"});
  const writes=[];
  await context.addInitScript(s=>{
    if(!localStorage.getItem("bodyquest.locale")) localStorage.setItem("bodyquest.locale","de");
    localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
  },session);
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
  const page=await context.newPage();
  const exceptions=[];
  page.on("pageerror",error=>exceptions.push(error.message));
  await page.goto(origin+"/profil");
  const languageMenu=page.getByRole("combobox",{name:"Sprache",exact:true});
  await languageMenu.waitFor();
  assert.equal(await languageMenu.locator("option").count(),10);
  await languageMenu.selectOption("en");
  await page.getByRole("combobox",{name:"Language",exact:true}).waitFor();
  await page.reload();
  const englishMenu=page.getByRole("combobox",{name:"Language",exact:true});
  await englishMenu.waitFor();
  assert.equal(await englishMenu.inputValue(),"en");
  await englishMenu.selectOption("de");
  await page.getByRole("combobox",{name:"Sprache",exact:true}).waitFor();
  await page.goto(origin+"/quests");
  const section=page.locator("[data-quest28]");
  await section.locator("summary").press("Enter");
  await section.getByRole("button",{name:"Heute starten",exact:true}).click();
  await section.getByRole("button",{name:"Erholt",exact:true}).click();
  await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
  const key="bodyquest:quest28:v1:"+uid;
  const kept=await page.evaluate(k=>localStorage.getItem(k),key);
  assert.ok(kept);
  for(const [language,label] of Object.entries(labels)){
    await page.evaluate(next=>{
      localStorage.setItem("bodyquest.locale",next);
      window.dispatchEvent(new Event("bodyquest:locale"));
    },language);
    await section.getByRole("heading",{name:label,exact:true}).waitFor();
    assert.equal(await section.getAttribute("lang"),language);
    assert.equal(await section.getAttribute("dir"),language==="ar"?"rtl":"ltr");
    assert.equal(await section.getByRole("progressbar").getAttribute("value"),"1");
    assert.equal(await section.locator('button[aria-pressed="true"]').count(),2);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),kept);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    const overflow=await section.getByRole("button").evaluateAll(buttons=>buttons.filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent));
    assert.deepEqual(overflow,[],language+" has overflowing buttons");
    if(language==="ar"){
      await section.getByRole("button",{name:"الأسبوع ٤",exact:true}).click();
      await section.getByRole("heading",{name:"حافظ على العادة",exact:true}).waitFor();
      await section.getByRole("button",{name:"تراجع عن التسجيل",exact:true}).waitFor();
      await section.getByRole("button",{name:"إعادة ضبط خطة ٢٨ يومًا",exact:true}).click();
      await section.getByRole("button",{name:"احتفظ بالخطة",exact:true}).click();
      assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),kept);
    }
  }
  await page.reload();
  await section.locator("summary").press("Enter");
  await section.getByRole("heading",{name:labels.ru,exact:true}).waitFor();
  assert.equal(await section.getByRole("progressbar").getAttribute("value"),"1");
  assert.equal(await page.getByRole("region",{name:"Quest der Woche",exact:true}).count(),1);
  assert.deepEqual(exceptions,[]);
  assert.deepEqual(writes,[]);
  console.log("28-day quest: in-profile language selection, 10 translations at 320px, Arabic RTL and action labels, language switch preserves progress, no API writes");
  await context.close();
} finally { await browser.close(); }
