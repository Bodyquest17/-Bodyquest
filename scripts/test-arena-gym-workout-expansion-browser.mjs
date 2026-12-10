import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const viewport of [{width:320,height:780},{width:1280,height:840}]){
  const context=await browser.newContext({...devices["Pixel 7"],viewport,locale:"de-DE"});
  const writes=[];
  const externalRequests=[];
  await context.addInitScript(s=>{
    if(!localStorage.getItem("bodyquest.locale")) localStorage.setItem("bodyquest.locale","de");
    localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
  },session);
  await context.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin===origin)return route.continue();
    if(url.origin!==fixture){externalRequests.push(url.origin);return route.abort();}
    const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
    if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
    if(req.method()!=="GET"&&!p.endsWith("/arena_has_access"))writes.push(p);
    return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?user:p.endsWith("/arena_has_access")?false:[]});
  });
  const page=await context.newPage(); page.setDefaultTimeout(12000);
  await page.goto(origin+"/arena");
  const gym=page.getByRole("group",{name:"Arena-Kategorien"}).getByRole("button",{name:"Gym",exact:true});
  await gym.click();
  await page.getByText("100 Workout-Übungen · 31 Anleitungen",{exact:true}).waitFor();
  const search=page.getByRole("searchbox",{name:"Übungen suchen"});
  await search.fill("Medizinball");
  await page.getByText(/^9 Workout-Übungen · /).waitFor();
  await page.getByRole("combobox",{name:"Muskelgruppe",exact:true}).selectOption("torso");
  await page.getByText(/^7 Workout-Übungen · /).waitFor();
  await page.getByRole("combobox",{name:"Muskelgruppe",exact:true}).selectOption("all");
  await search.fill("medicine ball");
  const med=page.locator("article").filter({has:page.getByRole("heading",{name:"Medizinball-Slam über Kopf",exact:true})});
  await med.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
  await search.fill("Kurzhantel-Floor-Press");
  const floor=page.locator("article").filter({has:page.getByRole("heading",{name:"Kurzhantel-Floor-Press",exact:true})});
  await floor.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
  await page.getByRole("button",{name:"Workout starten",exact:true}).click();
  await page.getByRole("heading",{name:"Aktives Workout",exact:true}).waitFor();
  const startSet=page.getByRole("button",{name:"Satz starten: Medizinball-Slam über Kopf",exact:true});
  await startSet.waitFor({state:"visible"});
  assert.equal(await startSet.isEnabled(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
  assert.deepEqual(writes,[]);
  await context.close();
  console.log("Arena "+viewport.width+"px: gym filter reports 100, nine medicine-ball options and seven core options, exercises added, set action ready.");
  }
}finally{await browser.close();}
