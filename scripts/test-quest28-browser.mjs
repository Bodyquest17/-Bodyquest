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
    const context=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
    const writes=[];
    let activeUid=uid;
    await context.addInitScript(s=>{ if (!localStorage.getItem("sb-bq-fixture-auth-token")) localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)); },session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&p!=="/rest/v1/rpc/get_today_missions") writes.push(p);
      const json=p==="/rest/v1/profiles"?{...profile,id:activeUid}:p==="/auth/v1/user"?{...authUser,id:activeUid}:[];
      return route.fulfill({status:200,headers,json});
    });
    try {
      const page=await context.newPage();
      const reactErrors=[];
      page.on("pageerror",error=>reactErrors.push(error.message));
      page.on("console",message=>{
        if(message.type()==="error" && /same key|duplicate key|unique.*key prop|hydration/i.test(message.text())) reactErrors.push(message.text());
      });
      await page.goto(origin+"/quests");
      const weekly=page.getByRole("region",{name:"Quest der Woche",exact:true});
      await weekly.getByText("0 von 3 Tagen",{exact:true}).waitFor();
      assert.equal(await weekly.count(),1);
      await weekly.getByRole("button",{name:"Heute abhaken",exact:true}).click();
      await weekly.getByText("1 von 3 Tagen",{exact:true}).waitFor();

      const section=page.getByRole("region",{name:"28-Tage-Quest",exact:true});
      const toggle=section.locator("summary");
      await toggle.press("Enter");
      await section.getByRole("button",{name:"Heute starten",exact:true}).click();
      await section.getByText("0 von 28 Check-ins",{exact:true}).waitFor();
      const choices=section.getByRole("group",{name:"Heutiger Check-in"});
      await choices.getByRole("button",{name:"Erholt",exact:true}).click();
      await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
      await choices.getByRole("button",{name:"Vorbereitet",exact:true}).click();
      assert.equal(await choices.getByRole("button",{name:"Vorbereitet",exact:true}).getAttribute("aria-pressed"),"true");
      await section.getByRole("button",{name:"Woche 4",exact:true}).click();
      await section.getByRole("heading",{name:"Mitnehmen",exact:true}).waitFor();
      await page.reload();
      await toggle.press("Enter");
      await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
      assert.equal(await weekly.count(),1);
      await weekly.getByText("1 von 3 Tagen",{exact:true}).waitFor();
      assert.equal(await choices.getByRole("button",{name:"Vorbereitet",exact:true}).getAttribute("aria-pressed"),"true");
      await section.getByRole("button",{name:"Check-in zurücknehmen",exact:true}).click();
      await section.getByText("0 von 28 Check-ins",{exact:true}).waitFor();
      await choices.getByRole("button",{name:"Bewegt",exact:true}).click();
      await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
      async function changeOwner(next) {
        activeUid=next;
        await page.evaluate(({next,session})=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify({...session,user:{...session.user,id:next}})),{next,session});
        await page.reload();
        await toggle.press("Enter");
      }
      await changeOwner("11111111-0000-0000-0000-000000000002");
      await section.getByRole("button",{name:"Heute starten",exact:true}).waitFor();
      await changeOwner(uid);
      await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
      await section.getByRole("button",{name:"28-Tage-Plan zurücksetzen",exact:true}).click();
      await section.getByRole("button",{name:"Behalten",exact:true}).click();
      await section.getByText("1 von 28 Check-ins",{exact:true}).waitFor();
      await section.getByRole("button",{name:"28-Tage-Plan zurücksetzen",exact:true}).click();
      await section.getByRole("button",{name:"Plan löschen",exact:true}).click();
      await section.getByRole("button",{name:"Heute starten",exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      assert.deepEqual(writes,[]);
      assert.deepEqual(reactErrors,[]);
      console.log("28-Tage-Quest "+name+": Start, Tagescheck, Wochenwechsel, Neuladen, Kontotrennung, Löschen; keine API-Schreibzugriffe.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
