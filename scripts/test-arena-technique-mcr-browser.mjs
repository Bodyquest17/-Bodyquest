import assert from "node:assert/strict";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { mobilityCardioRecoveryClips as clips } from "../lib/arenaTechniqueMobilityCardioRecovery.mjs";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// Local integrated build only. A fake Supabase origin is served strictly through browser fixtures.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const workoutNames={"bodyweight-18":"Dead Bug","bodyweight-19":"Bird Dog","bodyweight-22":"Mountain Climbers langsam","bodyweight-23":"Step-ups","bodyweight-29":"Skater Steps"};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  const context=await browser.newContext({...devices["Pixel 7"],reducedMotion:"reduce"});
  const writes=[];
  await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
  await context.route("**/*",route=>{
    const req=route.request(), url=new URL(req.url());
    if(url.origin===origin) return route.continue();
    if(url.origin!==fixture) return route.abort();
    const p=url.pathname;
    const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
    if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
    if(p.endsWith("/arena_complete_session")||p.endsWith("/arena_redeem_code")) writes.push(p);
    const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/arena_has_access")?true:[];
    return route.fulfill({status:200,headers,json});
  });
  const page=await context.newPage();
  await page.goto(origin+"/arena");
  await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
  for(const [slug,clip] of Object.entries(clips)) {
    const guide=arenaGuide.find(item=>item.slug===slug);
    const name=guide?.name??workoutNames[slug];
    assert.ok(name,slug);
    await page.getByRole("searchbox",{name:"Übungen suchen"}).fill(name);
    const article=guide
      ? page.locator("article").filter({has:page.locator("summary").filter({hasText:name})})
      : page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})});
    const details=guide ? article.locator("summary").filter({hasText:name}) : article.locator("summary").filter({hasText:"Technik, Sicherheit"});
    await details.click({timeout:4000});
    assert.equal(await article.locator("[data-bodyquest-exercise-anatomy]").count(),1,slug);
    const player=article.locator("[data-bodyquest-technique-clip]");
    await player.locator("summary").click({timeout:4000});
    const fig=player.getByRole("img",{name:"Schematische Figur: "+clip.title});
    await fig.waitFor({timeout:4000});
    const firstFigure=await fig.innerHTML();
    await player.getByRole("button",{name:"Phase 2: "+clip.labels[1]}).click();
    assert.notEqual(await fig.innerHTML(),firstFigure,slug);
    assert.ok(await player.getByText(clip.cues[1],{exact:false}).isVisible(),slug);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,slug);
  }
  assert.deepEqual(writes,[]);
  console.log(`Rendered ${Object.keys(clips).length} supplemental exercises using their current Arena search, with anatomy, phase labels and rendered motion; no writes.`);
} finally { await browser.close(); }
