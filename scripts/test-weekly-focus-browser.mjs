import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3039";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:8,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:360,height:800}}]]){
    const context=await browser.newContext(opts);
    const writes=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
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
    try {
      const page=await context.newPage();
      await page.goto(origin+"/quests");
      const section=page.getByRole("region",{name:"Quest der Woche",exact:true});
      await section.waitFor();
      assert.equal(await section.getByText("Level 8").isVisible(),true);
      assert.equal(await section.getByText("0 von 3 Tagen").isVisible(),true);
      await section.getByRole("button",{name:"Heute abhaken"}).click();
      assert.equal(await section.getByText("1 von 3 Tagen").isVisible(),true);
      await page.reload();
      await section.waitFor();
      await section.getByText("1 von 3 Tagen").waitFor();
      await section.getByRole("button",{name:"Häkchen zurücknehmen"}).click();
      assert.equal(await section.getByText("0 von 3 Tagen").isVisible(),true);
      const choices=section.getByRole("group",{name:"Deine Aufgabe für heute"});
      await choices.waitFor();
      assert.equal(await choices.getByRole("button").count(),3);
      await choices.getByRole("button",{name:"Vorbereitung",exact:true}).click();
      await section.getByText("Krafteinheit vorbereiten").waitFor();
      assert.equal(await section.getByText("0 von 3 Tagen").isVisible(),true);
      await section.getByRole("button",{name:"Heute abhaken"}).click();
      await section.getByText("Heute abgehakt: Vorbereitung.").waitFor();
      const calendar=section.getByRole("list",{name:"Abgehakte Wochentage"});
      assert.equal(await calendar.getByRole("listitem").count(),7);
      const weekday=(await calendar.locator('[aria-current="date"]').getAttribute("aria-label")).split(":")[0];
      assert.equal(await calendar.getByRole("listitem",{name:weekday+": abgehakt"}).count(),1);
      await page.reload();
      await section.getByText("Heute abgehakt: Vorbereitung.").waitFor();
      await section.getByRole("button",{name:"Häkchen zurücknehmen"}).click();
      await page.getByText("Sporttage und Erholung eintragen",{exact:true}).click();
      await page.getByLabel("Sport oder Erholung am "+weekday,{exact:true}).selectOption("recovery");
      await page.getByRole("button",{name:"Wochenplan speichern",exact:true}).click();
      await section.getByText("Pause bewusst einhalten").waitFor();
      assert.equal(await choices.count(),0);
      await section.getByRole("button",{name:"Heute abhaken"}).click();
      await section.getByText("Heute abgehakt: Ruhetag.").waitFor();
      assert.equal(await section.getByText("1 von 3 Tagen").isVisible(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      assert.deepEqual(writes,[]);
      console.log("Quest der Woche "+name+": Level, Ziel, speichern/neu laden, rückgängig, keine Backend-Schreibzugriffe.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
