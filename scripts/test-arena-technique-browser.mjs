import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// Requires local build with NEXT_PUBLIC_SUPABASE_URL=https://bq-fixture.invalid.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3015";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [mode,device,reducedMotion] of [["desktop",{},"no-preference"],["mobile",devices["Pixel 7"],"reduce"]]) {
    const context=await browser.newContext({...device,reducedMotion});
    const mutationCalls=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(p.endsWith("/arena_complete_session")||p.endsWith("/arena_redeem_code")) mutationCalls.push(p);
      const json = p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/arena_has_access")?true:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/arena");
    await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
    const card=page.locator("article").filter({has:page.getByRole("heading",{name:"Kniebeugen",exact:true})});
    const info=card.locator("summary").filter({hasText:"Technik, Sicherheit & Muskeln"});
    await info.click();
    assert.equal(await card.locator("[data-bodyquest-exercise-anatomy]").count(),1);
    const clip=card.locator("[data-bodyquest-technique-clip]");
    await clip.locator("summary").click();
    const player=clip.locator("[data-technique-playing]");
    const figure=clip.getByRole("img",{name:"Schematische Figur: Kniebeuge"});
    await figure.waitFor();
    assert.equal(await player.getAttribute("data-technique-playing"),"false");
    assert.equal(await player.getAttribute("data-technique-phase"),"0");
    const start=await figure.innerHTML();
    await clip.getByRole("button",{name:"Phase 2: Beugen"}).click();
    assert.equal(await player.getAttribute("data-technique-phase"),"1");
    assert.notEqual(await figure.innerHTML(),start);
    await clip.getByRole("button",{name:"Phase 1: Aufrichten"}).click();
    assert.equal(await figure.innerHTML(),start);
    if(reducedMotion==="reduce") {
      assert.equal(await clip.getByRole("button",{name:"Abspielen"}).count(),0);
      assert.equal(await clip.getByText("Einzelbilder: Wähle eine Phase.").isVisible(),true);
    } else {
      await clip.getByRole("button",{name:"Abspielen"}).click();
      await page.waitForFunction(()=>document.querySelector('[data-technique-playing="true"][data-technique-phase="1"]'));
      await clip.getByRole("button",{name:"Pause"}).click();
      assert.equal(await player.getAttribute("data-technique-playing"),"false");
      await clip.getByRole("button",{name:"Fortsetzen"}).click();
      await clip.getByRole("button",{name:"Noch einmal ansehen"}).waitFor();
      assert.equal(await player.getAttribute("data-technique-phase"),"2");
      assert.equal(await figure.innerHTML(),start);
      await clip.getByRole("button",{name:"Noch einmal ansehen"}).click();
      await info.click();
      assert.equal(await clip.count(),0);
    }
    const unsupported=page.locator("article").filter({has:page.getByRole("heading",{name:"Enge Liegestütze",exact:true})});
    await unsupported.locator("summary").click();
    assert.equal(await unsupported.locator("[data-bodyquest-technique-clip]").count(),0);
    assert.equal(await unsupported.locator("[data-bodyquest-exercise-anatomy]").count(),1);
    const guide=page.locator("article").filter({has:page.locator("summary").filter({hasText:"Aufstehen vom Stuhl"})});
    await guide.locator("summary").filter({hasText:"Aufstehen vom Stuhl"}).click();
    await guide.locator("[data-bodyquest-technique-clip] summary").click();
    await guide.getByRole("img",{name:"Schematische Figur: Aufstehen vom Stuhl"}).waitFor();
    assert.equal(await guide.getByText("Stell den Stuhl gegen eine Wand und vermeide Schwung.",{exact:false}).isVisible(),true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    for(const [category,query,displayName,phaseName] of [
      ["cardio","Marching in Place","Lockeres Gehen auf der Stelle","Knie leicht anheben"],
      ["recovery","Schulterblattheben","Schulterblattheben an der Wand","Ein Stück hochschieben"],
      ["regeneration","Sprunggelenke im Sitzen","Sprunggelenke im Sitzen bewegen","Fußspitze von dir weg"],
      ["cardio","Crosstrainer","Crosstrainer locker","Ruhig gleiten"],
      ["gym","Goblet Squat","Goblet Squat","Knie und Hüfte beugen"],
      ["bodyweight","Erhöhte Liegestütze","Erhöhte Liegestütze","Brustkorb senken"],
    ]) {
      await page.goto(origin+"/arena?category="+category);
      await page.getByRole("searchbox",{name:"Übungen suchen"}).fill(query);
      const marked=page.locator("article").filter({has:page.locator("summary").filter({hasText:"Mini-Clip"})});
      await marked.locator("summary").filter({hasText:"Mini-Clip"}).click();
      const demo=marked.locator("[data-bodyquest-technique-clip]");
      await demo.locator("summary").click();
      await demo.getByRole("img",{name:"Schematische Figur: "+displayName}).waitFor();
      await demo.getByRole("button",{name:"Phase 2: "+phaseName}).click();
      assert.equal(await demo.locator("[data-technique-phase]").getAttribute("data-technique-phase"),"1");
    }
    await page.goto(origin+"/arena?category=gym");
    await page.getByRole("searchbox",{name:"Übungen suchen"}).fill("Goblet Squat");
    const squat=page.locator("article").filter({has:page.getByRole("heading",{name:"Goblet Squat",exact:true})});
    await squat.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    await page.getByRole("button",{name:"Workout starten",exact:true}).click();
    const workout=page.getByRole("heading",{name:"Aktives Workout",exact:true}).locator("..");
    await workout.locator("summary").filter({hasText:"Technik, Sicherheit & Muskeln"}).click();
    assert.equal(await workout.locator("[data-arena-technique-text] li").count(),3);
    await workout.locator("[data-bodyquest-technique-clip] summary").click();
    await workout.getByRole("img",{name:"Schematische Figur: Goblet Squat"}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    assert.deepEqual(mutationCalls,[]);
    await context.close();
    console.log(`Arena technique fixtures: ${mode}, reduced motion ${reducedMotion}, no writes.`);
  }
} finally { await browser.close(); }
