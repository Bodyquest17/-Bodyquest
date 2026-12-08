import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// All auth/access and history responses are local fixtures; no real user, XP or workout writes.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3199";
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
    page.setDefaultTimeout(9000);
    await page.goto(origin+"/arena");
    await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
    const choices=page.getByRole("group",{name:"Arena-Kategorien"});
    const library=page.locator("section[aria-labelledby='arena-exercise-guide']");
    const search=page.getByRole("searchbox",{name:"Übungen suchen"});
    const focus=page.locator("[data-arena-exercise-focus]");
    const functional=choices.getByRole("button",{name:"Functional",exact:true});
    const stretching=choices.getByRole("button",{name:"Dehnen",exact:true});
    await functional.click();
    assert.equal(await functional.getAttribute("aria-pressed"),"true");
    assert.equal(await focus.getAttribute("data-arena-exercise-focus"),"functional");
    await library.getByText("14 von 172 Anleitungen.",{exact:false}).waitFor();
    await search.fill("Koffertragen");
    await library.locator("[data-arena-exercise=single-suitcase-carry] > summary").waitFor();
    assert.equal(await library.locator("article").count(),1);
    await search.fill("");
    await page.getByText("Kniebeugen",{exact:true}).waitFor();
    await stretching.click();
    assert.equal(await stretching.getAttribute("aria-pressed"),"true");
    assert.equal(await page.getByRole("heading",{name:/^Mein Workout/}).count(),0);
    await library.getByText("20 von 172 Anleitungen.",{exact:false}).waitFor();
    await search.fill("Wadendehnung");
    await library.locator("[data-arena-exercise=wall-calf] > summary").waitFor();
    const muscle=page.locator("#arena-muscle-filter");
    await muscle.selectOption("arms");
    await page.getByText("Keine Übung gefunden.",{exact:false}).waitFor();
    assert.equal(await library.locator("article").count(),0);
    await page.getByRole("button",{name:"Suche und Filter zurücksetzen",exact:true}).click();
    assert.equal(await muscle.inputValue(),"all");
    assert.equal(await search.inputValue(),"");
    await choices.getByRole("button",{name:"Cardio",exact:true}).click();
    await page.locator("#arena-cardio-timer").waitFor();
    await page.goto(origin+"/arena?category=stretching");
    await page.locator('[data-arena-exercise-focus="stretching"]').waitFor();
    await page.evaluate(()=>localStorage.setItem("bodyquest.locale","ar"));
    await page.reload();
    const ar=page.locator('[data-arena-exercise-focus="stretching"]');
    await ar.waitFor();
    assert.equal(await ar.getAttribute("dir"),"rtl");
    assert.equal(await ar.getAttribute("lang"),"ar");
    await choices.getByRole("button",{name:"الإطالة",exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    assert.deepEqual(writes,[]);
    console.log("PASS",label);
  } finally { await context.close(); }
}
try {
  await run("desktop",{viewport:{width:1280,height:850}});
  await run("320px touch",{viewport:{width:320,height:680},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  await run("premium-locked desktop",{viewport:{width:1100,height:820}},true);
} finally { await browser.close(); }
