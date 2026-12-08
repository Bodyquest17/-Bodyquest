import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    let activeUid=uid,activeTarget=2000;
    const secondUid="11111111-0000-0000-0000-000000000002";
    await context.addInitScript(s=>{
      const viewed=localStorage.getItem("test-uid")??s.user.id;
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify({...s,user:{...s.user,id:viewed}}));
      const key="bodyquest-health:2026-12-06";
      if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify({steps:11000,meals:[]}));
      const settings="bodyquest-nutrition-settings";
      if(localStorage.getItem(settings)===null)localStorage.setItem(settings,JSON.stringify({creditSteps:true}));
      const setItem=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(window.failStepWrite&&key.startsWith("bodyquest-saved-steps:"))throw new Error("synthetic storage limit");
        return setItem.call(this,key,value);
      };
    },session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(url.pathname.endsWith("/arena_has_access")) return route.fulfill({status:200,headers,json:false});
      if(url.pathname.endsWith("/arena_complete_session")){
        assert.equal(req.method(),"POST");
        return route.fulfill({status:200,headers,json:{xp_awarded:5}});
      }
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?{...profile,id:activeUid,calorie_target:activeTarget}:url.pathname==="/auth/v1/user"?{...authUser,id:activeUid}:[]});
    });

    const page=await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));
    await page.goto(origin+"/health#health-calories");
    const panel=page.locator("[data-bodyquest-activity-targets]");
    const opt=page.getByRole("checkbox",{name:"Mein Basisziel enthält keine Schritte. Ab dem ersten Schritt anrechnen.",exact:true});
    const expectBudget=amount=>page.getByText("Tagesziel "+amount+" − erfasst 0 kcal",{exact:true}).waitFor();
    await expectBudget("2.200");
    if(process.env.BODYQUEST_TEST_STEP_FLAG_OFF==="1"){
      assert.equal(await opt.count(),0);
      assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith("bodyquest-step-budget-choice:"))),false);
      await context.close();
      console.log("First-step flag off "+mode+": legacy unchanged; no preference created.");
      continue;
    }
    await opt.check();
    await expectBudget("2.000");
    async function record(n){
      await page.goto(origin+"/health#health-steps");
      const section=page.locator("section").filter({has:page.getByRole("heading",{name:"Schritte",exact:true})});
      await section.getByLabel("Schrittzahl des Tages",{exact:true}).fill(String(n));
      await section.getByRole("button",{name:"Speichern",exact:true}).click();
    }
    await record(1);
    await page.goto(origin+"/health#health-calories");
    await expectBudget("2.000,04");
    await panel.getByText("Ab dem ersten gespeicherten Schritt: ca. 0,04 kcal geschätzt · im Ziel enthalten.",{exact:true}).waitFor();
    await record(5000);
    await page.goto(origin+"/health#health-calories");
    await expectBudget("2.200");
    await record(4000);
    await page.goto(origin+"/health#health-calories");
    await expectBudget("2.160");
    await page.evaluate(()=>{window.failStepWrite=true;});
    await record(9000);
    await page.getByText("Nicht gespeichert. Die bisherige Schrittzahl bleibt.",{exact:true}).waitFor();
    await page.goto(origin+"/health#health-calories");
    await expectBudget("2.160");
    await page.reload();
    await expectBudget("2.160");
    activeTarget=1900;
    await page.reload();
    await expectBudget("1.900");
    const reconfirm=page.getByRole("button",{name:"Neues Basisziel ohne Schritte bestätigen",exact:true});
    await reconfirm.click();
    await expectBudget("2.060");
    activeTarget=2000;
    await page.reload();
    await expectBudget("2.000");
    await reconfirm.click();
    await expectBudget("2.160");
    const day=page.locator("[data-bodyquest-health-diary]");
    await day.locator("summary").click();
    await day.getByRole("button",{name:"Vorheriger Tag",exact:true}).click();
    await expectBudget("2.000");
    await day.getByRole("button",{name:"Zu heute",exact:true}).click();
    await expectBudget("2.160");
    const adjustment=panel.getByLabel("Anpassung in kcal (+/−)",{exact:true});
    await adjustment.fill("50");
    await panel.getByRole("button",{name:"Für diesen Tag speichern"}).click();
    await expectBudget("2.050");
    await panel.getByRole("button",{name:"Anpassung entfernen"}).click();
    await expectBudget("2.160");
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("bodyquest-health:2026-12-06")).steps),11000);
    activeUid=secondUid;
    await page.evaluate(id=>localStorage.setItem("test-uid",id),secondUid);
    await page.reload();
    await opt.waitFor();
    assert.equal(await opt.isChecked(),false);
    await opt.check();
    await expectBudget("2.000");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Owned first step ${mode}: legacy isolated, 1/5000/correction, failed storage, manual override, separate dates and accounts.`);
  }
} finally { await browser.close(); }
