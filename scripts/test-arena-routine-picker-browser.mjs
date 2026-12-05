import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// All auth/access and history responses are local fixtures; no real user, XP or workout writes.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

async function run(label,device,locked=false){
  const context=await browser.newContext({...device,reducedMotion:"reduce"});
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
    await page.goto(origin+"/arena");
    await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
    const picker=page.locator("#arena-workout-templates");
    await picker.locator(":scope > summary").click();
    await picker.getByText("17 passende Vorlagen").waitFor();
    await picker.getByLabel("Ort",{exact:true}).selectOption("home");
    await picker.getByLabel("Trainingsziel",{exact:true}).selectOption("cardio");
    await picker.locator("summary",{hasText:"Zeit & Geräte filtern"}).click();
    await picker.getByLabel("Ungefähre Dauer",{exact:true}).selectOption("15");
    await picker.getByLabel("Verwendetes Gerät",{exact:true}).selectOption("none");
    assert.equal(await picker.getByLabel("Vorlage wählen",{exact:true}).inputValue(),"home-low-impact");
    const add=picker.getByRole("button",{name:"Vorlage zum Workout hinzufügen"});
    if(locked){
      assert.equal(await add.isDisabled(),true);
    }else{
      const card=page.locator("section").filter({has:page.getByRole("heading",{name:/^Mein Workout/})});
      const starting=page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})});
      await starting.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
      await card.getByRole("button",{name:"Wandliegestütze ×",exact:true}).waitFor();
      await add.click();
      await page.getByRole("heading",{name:"Mein Workout (3 Übungen)",exact:true}).waitFor();
      await card.getByRole("button",{name:"Wandliegestütze ×",exact:true}).waitFor();
      await card.getByRole("button",{name:"Marching in Place ×",exact:true}).waitFor();
      await card.getByRole("button",{name:"Skater Steps ×",exact:true}).waitFor();
      assert.equal(await add.isDisabled(),true);
      assert.equal(await page.getByRole("heading",{name:"Aktives Workout",exact:true}).count(),0);
    }
    await picker.getByLabel("Verwendetes Gerät",{exact:true}).selectOption("cable");
    assert.equal(await picker.getByText("0 passende Vorlagen").isVisible(),true);
    await picker.getByRole("button",{name:"Vorlagenfilter zurücksetzen"}).click();
    assert.equal(await picker.getByText("17 passende Vorlagen").isVisible(),true);
    assert.deepEqual(writes,[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    console.log("Workout template picker passed:",label);
  } finally { await context.close(); }
}

try{
  await run("desktop",{viewport:{width:1280,height:840}});
  await run("mobile",{...devices["Pixel 7"],viewport:{width:360,height:800}});
  await run("locked access",{viewport:{width:1280,height:840}},true);
}finally{await browser.close();}
