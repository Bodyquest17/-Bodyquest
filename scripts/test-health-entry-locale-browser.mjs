import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin = process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018", backend = "https://bq-fixture.invalid";
const uid = "11111111-0000-0000-0000-000000000001";
const profile = { id:uid, username:"Fixture", onboarding_done:true, goals_secondary:[], total_xp:0, level:1, weight_kg:80, height_cm:180, age:28, notifications:{} };
const authUser = { id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session = { access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser };
const fixtureDiary = {
  steps:7333, waterMl:1000, sleepMinutes:480, note:"Fixture unchanged",
  meals:[{id:"fixture-meal",type:"Mittagessen",name:"Unverändertes Test-Essen",amount:"100 g",kcal:124,protein:7,carbs:22,fat:2}],
  supplements:[],
};
const browser = await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}), args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["ru", {...devices["Pixel 7"],viewport:{width:320,height:800}}],["de",{viewport:{width:1280,height:840}}]]) {
    const context = await browser.newContext({...device,locale:mode==="ru"?"ru-RU":"de-DE"});
    const requests=[];
    await context.addInitScript(({session,fixtureDiary,mode}) => {
      localStorage.setItem("bodyquest.locale",mode);
      const now = new Date();
      const p = (n) => String(n).padStart(2,"0");
      const key = `bodyquest-health:${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`;
      if(!localStorage.getItem("sb-bq-fixture-auth-token")) localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(fixtureDiary));
    },{session,fixtureDiary,mode});
    await context.route("**/*",route => {
      const req=route.request(), url=new URL(req.url());
      if (url.origin === origin) return route.continue();
      if (url.origin !== backend) return route.abort();
      requests.push([req.method(),url.pathname]);
      const headers = {"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if (req.method() === "OPTIONS") return route.fulfill({status:204,headers});
      return route.fulfill({ status:200, headers, json: url.pathname === "/rest/v1/profiles" ? {...profile,id:url.searchParams.get("id").replace(/^eq\./,"")} : [] });
    });
    const page=await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(45000);
    const ru=mode==="ru";
    await page.goto(origin+"/health#health-steps");
    const steps=page.getByRole("heading",{name:ru?"Шаги":"Schritte",exact:true});
    await steps.waitFor();
    assert.equal(await steps.locator("..").getAttribute("lang"),mode);
    const stepInput=page.getByRole("textbox",{name:ru?"Количество шагов за день":"Schrittzahl des Tages",exact:true});
    const save=()=>page.getByRole("button",{name:ru?"Сохранить":"Speichern",exact:true});
    await stepInput.fill("-1"); await save().click();
    await page.getByText(ru?"Укажи число шагов от 0 до 200 000.":"Bitte eine gültige Schrittzahl von 0 bis 200.000 eingeben.",{exact:true}).waitFor();
    await stepInput.fill("1234"); await save().click();
    await page.getByText(ru?"Сохранено на этом устройстве.":"Auf diesem Gerät gespeichert.",{exact:true}).waitFor();
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith("bodyquest-health:")))));
    assert.equal(stored.steps,1234);
    assert.equal(stored.meals[0].name,"Unverändertes Test-Essen");
    await page.goto(origin+"/health#health-sleep");
    await page.getByRole("heading",{name:ru?"Сон":"Schlaf",exact:true}).waitFor();
    await page.getByRole("spinbutton",{name:ru?"Часы сна":"Stunden Schlaf",exact:true}).fill("9");
    await page.getByRole("spinbutton",{name:ru?"Минуты сна":"Minuten Schlaf",exact:true}).fill("20");
    await save().click();
    await page.getByText(ru?/9 ч 20 мин/:/9 h 20 min/).last().waitFor();
    await page.goto(origin+"/health#health-notes");
    await page.getByRole("heading",{name:ru?"Мои заметки":"Meine Notizen",exact:true}).waitFor();
    await page.getByRole("textbox",{name:ru?"Заметка о дне":"Tagesnotiz",exact:true}).fill("Fixture unchanged locale");
    await page.getByRole("button",{name:ru?"Сохранить заметку":"Notiz speichern",exact:true}).click();
    await page.getByText(ru?"Сохранено на этом устройстве.":"Auf diesem Gerät gespeichert.",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    assert.equal(requests.some(([method])=>!["GET","OPTIONS"].includes(method)),false);
    await context.close();
    console.log("health entry locale "+mode+": headings, accessible fields, validation, status, unchanged stored data.");
  }
}finally{await browser.close();}
