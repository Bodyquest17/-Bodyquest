import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
const cases=[
  {
    "lang": "de",
    "browser": "de-DE",
    "title": "Trainings-Arena",
    "search": "Übungen suchen",
    "start": "Workout starten",
    "active": "Aktives Workout",
    "finish": "Workout abschließen",
    "back": "Zur Übungsauswahl",
    "add": "+ Zum Workout",
    "need": "Erfasse mindestens einen abgeschlossenen Satz."
  },
  {
    "lang": "ru",
    "browser": "ru-RU",
    "title": "Тренировочная арена",
    "search": "Поиск упражнений",
    "start": "Начать тренировку",
    "active": "Текущая тренировка",
    "finish": "Завершить тренировку",
    "back": "К выбору упражнений",
    "add": "+ В тренировку",
    "need": "Запиши хотя бы один завершённый подход."
  },
  {
    "lang": "en",
    "browser": "en-US",
    "title": "Training arena",
    "search": "Search exercises",
    "start": "Start workout",
    "active": "Active workout",
    "finish": "Finish workout",
    "back": "Back to exercise selection",
    "add": "+ Add to workout",
    "need": "Log at least one completed set."
  }
];
try{
for(const item of cases){
  const context=await browser.newContext({...devices["Pixel 7"],viewport:{width:320,height:780},locale:item.browser});
  const writes=[];
  const externalRequests=[];
  await context.addInitScript(({s,lang})=>{
    if(!localStorage.getItem("bodyquest.locale")) localStorage.setItem("bodyquest.locale",lang);
    localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
  },{s:session,lang:item.lang});
  await context.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin===origin)return route.continue();
    if(url.origin!==fixture){externalRequests.push(url.origin);return route.abort();}
    const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
    if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
    if(req.method()!=="GET"&&!p.endsWith("/arena_has_access"))writes.push(p);
    return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?user:p.endsWith("/arena_has_access")?false:[]});
  });
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(origin+"/arena");
  await page.getByRole("heading",{name:item.title,exact:true}).waitFor();
  await page.getByRole("searchbox",{name:item.search,exact:true}).fill("gym-01");
  await page.getByRole("button",{name:item.add,exact:true}).click();
  await page.getByRole("button",{name:item.start,exact:true}).click();
  await page.getByRole("heading",{name:item.active,exact:true}).waitFor();
  assert.equal(await page.getByRole("button",{name:item.finish,exact:true}).isDisabled(),true);
  assert.equal(await page.locator("#arena-finish-feedback").textContent(),item.need);
  await page.getByRole("button",{name:item.back,exact:true}).click();
  await page.getByRole("searchbox",{name:item.search,exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true);
  assert.deepEqual(writes,[]);
  await context.close();
  console.log("Arena workflow:", item.lang);
}
}finally{await browser.close();}
