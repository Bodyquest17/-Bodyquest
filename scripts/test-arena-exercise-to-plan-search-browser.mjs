import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  const context=await browser.newContext({...devices["Pixel 7"],viewport:{width:320,height:780},locale:"de-DE"});
  const writes=[];
  const externalRequests=[];
  await context.addInitScript(s=>{
    localStorage.setItem("bodyquest.locale","de");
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
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  await page.goto(origin+"/arena");
  const category=page.getByRole("group",{name:"Arena-Kategorien"});
  const section=page.locator("#arena-workout-templates");
  const summary=section.locator(":scope > summary");
  const plans=section.locator("#arena-plan-search");
  const exercises=page.getByRole("searchbox",{name:"Übungen suchen"});
  const transfer=page.getByRole("button",{name:"Vorlagen dazu suchen",exact:true});
  await category.getByRole("button",{name:"Gym",exact:true}).click();
  assert.equal(await transfer.count(),0);
  await exercises.fill("   ");
  assert.equal(await transfer.count(),0);

  // The strength category stays Gym even after manually browsing a different plan tab.
  await summary.click();
  const gym=section.getByRole("button",{name:"Gym",exact:true});
  assert.equal(await gym.getAttribute("aria-pressed"),"true");
  const prior=await section.locator("button[aria-pressed=false]").first().getAttribute("aria-label");
  await section.getByRole("button",{name:prior,exact:true}).first().click();
  assert.equal(await gym.getAttribute("aria-pressed"),"false");
  await summary.click();
  await exercises.fill("  Bauch  ");
  assert.equal(await section.evaluate(el=>el.open),false,"typing alone must not open the panel");
  assert.ok((await transfer.boundingBox()).height>=44);
  await transfer.click();
  await plans.waitFor({state:"visible"});
  assert.equal(await section.evaluate(el=>el.open),true);
  assert.equal(await gym.getAttribute("aria-pressed"),"true");
  assert.equal(await category.getByRole("button",{name:"Gym",exact:true}).getAttribute("aria-pressed"),"true");
  assert.equal(await plans.inputValue(),"Bauch");
  assert.equal(await summary.evaluate(el=>el.ownerDocument.activeElement===el),true);
  await plans.fill("Kraft");
  assert.equal(await exercises.inputValue(),"  Bauch  ");
  assert.equal(await plans.inputValue(),"Kraft");
  const pickPlan=section.getByRole("combobox",{name:"Vorlage wählen",exact:true});
  await plans.fill("Chest");
  assert.ok((await pickPlan.locator("option").allTextContents()).includes("Gym: Brust an zwei Maschinen"));
  await pickPlan.selectOption("gym-chest-machine-basics");
  assert.match(await section.getByRole("list",{name:"Übungen dieser Vorlage"}).innerText(),/Brustpresse[\s\S]*Butterfly-Maschine/);
  const add=section.getByRole("button",{name:/Vorlage zum Workout hinzufügen/i});
  await add.click();
  assert.equal(await add.isDisabled(),true,"already-added movements are not offered again");
  await plans.fill("Glutes");
  assert.ok((await pickPlan.locator("option").allTextContents()).includes("Gym: Beine & Po an Maschinen"));
  await section.getByRole("button",{name:"Calisthenics",exact:true}).click();
  await plans.fill("Sixpack");
  assert.ok((await pickPlan.locator("option").allTextContents()).includes("Calisthenics: Stütz-Basics für den Bauch"));
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
  assert.deepEqual(writes,[]);
  await context.close();
  console.log("Arena 320px: typing alone does not open plans, explicit Bauch search carries Gym and focus, filters remain independently editable, no writes.");
}finally{await browser.close();}
