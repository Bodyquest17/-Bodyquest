import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE"});
    const writes=[];
    await context.addInitScript(s=>{
      localStorage.setItem("bodyquest.locale","de");
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
    },session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==fixture)return route.abort();
      const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(p.endsWith("/arena_complete_session")) writes.push(req.postDataJSON());
      else if(req.method()!=="GET")assert.equal(p,"/rest/v1/rpc/arena_has_access");
      return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:
        p.endsWith("/arena_has_access")?false:p.endsWith("/arena_complete_session")?{xp_awarded:5}:[]});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(9000);
    await page.goto(origin+"/arena");
    const picker=page.locator("#arena-workout-templates");
    await picker.locator(":scope > summary").click();
    const nav=picker.getByRole("group",{name:"Planbereiche"});
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    await picker.getByLabel("Vorlage wählen",{exact:true}).selectOption("gym-upper");
    await picker.getByText("Vorlage: ca. 50–83 kcal zusätzlich",{exact:true}).waitFor();
    await nav.getByRole("button",{name:"Cardio",exact:true}).click();
    await picker.getByLabel("Vorlage wählen",{exact:true}).selectOption("cardio-bike");
    await picker.getByText("Vorlage: ca. 52 kcal zusätzlich",{exact:true}).waitFor();
    await nav.getByRole("button",{name:"Regeneration",exact:true}).click();
    assert.equal(await picker.locator("[data-bodyquest-plan-energy-forecast]").count(),0);
    await picker.locator(":scope > summary").click();
    const exercise=page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})});
    const exercisePreview=exercise.locator("[data-bodyquest-exercise-energy-forecast]");
    await exercisePreview.locator("summary").click();
    await exercisePreview.getByText("Ca. 3 kcal zusätzlich bei dieser Zeit.",{exact:true}).waitFor();
    await exercisePreview.getByLabel("Geplante Zeit für Wandliegestütze",{exact:true}).selectOption("180");
    await exercisePreview.getByText("Ca. 8 kcal zusätzlich bei dieser Zeit.",{exact:true}).waitFor();
    assert.equal(writes.length,0);
    for(const name of ["Wandliegestütze","Erhöhte Liegestütze"]){
      const card=page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})});
      await card.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    }
    await page.getByRole("button",{name:"Workout starten",exact:true}).click();
    for(const name of ["Wandliegestütze","Erhöhte Liegestütze"]){
      await page.getByRole("button",{name:"Satz starten: "+name,exact:true}).click();
      await page.getByRole("button",{name:"Satz beenden: "+name,exact:true}).click();
    }
    const total=page.locator("[data-bodyquest-workout-energy-total]");
    assert.equal(await total.count(),0);
    const blocks=page.locator("[data-bodyquest-exercise-energy]");
    await blocks.first().locator("summary").click();
    await page.getByLabel("Tatsächliche Zeit für Wandliegestütze (Sek.)",{exact:true}).fill("180");
    await blocks.first().getByText("Grob geschätzt: ca. 8 kcal zusätzlich.",{exact:true}).waitFor();
    await page.getByText(/Teilsumme als Schätzung: ca. 8 kcal zusätzlich · 1 von 2/).waitFor();
    await page.reload();
    await page.getByRole("button",{name:"Workout fortsetzen",exact:true}).click();
    await page.getByText(/Teilsumme als Schätzung: ca. 8 kcal zusätzlich · 1 von 2/).waitFor();
    await blocks.nth(1).locator("summary").click();
    await page.getByLabel("Tatsächliche Zeit für Erhöhte Liegestütze (Sek.)",{exact:true}).fill("120");
    await page.getByText(/Workout-Schätzung: ca. 13 kcal zusätzlich · 2 von 2/).waitFor();
    await page.getByRole("button",{name:"Workout abschließen",exact:true}).click();
    await page.getByText("Workout gespeichert! +5 Arena-XP",{exact:true}).waitFor();
    await page.getByText(/Workout-Schätzung: ca. 13 kcal zusätzlich · 2 von 2/).waitFor();
    assert.equal(writes.length,1);
    assert.deepEqual(writes[0].p_exercises.map(x=>Object.keys(x).sort()),[["sets","slug","weight_kg"],["sets","slug","weight_kg"]]);
    assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(key=>key.startsWith("bodyquest-workout-activity:"))),[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena energy "+mode+": reference duration, partial and complete recorded time, persisted draft, no automatic calorie entry.");
  }
}finally{await browser.close();}
