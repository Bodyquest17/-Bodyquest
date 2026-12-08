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
      window.bqVibrations=0;
      Object.defineProperty(navigator,"vibrate",{value:()=>{window.bqVibrations++;return true;}});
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
    page.setDefaultTimeout(10000);
    const startTime=Date.now();
    const clock=offset=>page.clock.setFixedTime(new Date(startTime+offset));
    const exactButton=(label)=>page.getByRole("button",{name:label,exact:true});
    const add=()=>page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})})
      .getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    const timer=page.getByRole("region",{name:"Pausentimer",exact:true});
    const timeLabel=timer.getByRole("timer");
    const startRest=()=>timer.getByRole("button",{name:"Starten",exact:true}).click();
    const state=()=>page.evaluate(id=>JSON.parse(sessionStorage.getItem("bodyquest:arena-draft:v1:"+id)),uid);
    await clock(0);
    await page.goto(origin+"/arena");
    await add();
    await exactButton("Workout starten").click();
    const logger=page.locator("[data-bodyquest-set-logger]");
    const reps=logger.getByLabel("Tatsächliche Wiederholungen: Wandliegestütze",{exact:true});
    const addSet=logger.getByRole("button",{name:"Einen Satz hinzufügen: Wandliegestütze",exact:true});
    assert.equal(await reps.inputValue(),"");
    await reps.fill("0");
    assert.equal(await addSet.isDisabled(),true);
    for(const n of ["10","8","12"]){await reps.fill(n);await addSet.click();assert.equal(await reps.inputValue(),"");}
    await logger.getByText("Tatsächliche Wiederholungen: 1: 10 · 2: 8 · 3: 12",{exact:true}).waitFor();
    assert.deepEqual((await state()).setLogs["bodyweight-01"].map(x=>x.reps),[10,8,12]);
    await page.reload();
    await exactButton("Workout fortsetzen").click();
    await logger.getByText("Tatsächliche Wiederholungen: 1: 10 · 2: 8 · 3: 12",{exact:true}).waitFor();
    await logger.getByRole("button",{name:"Einen Satz abziehen: Wandliegestütze",exact:true}).click();
    await logger.getByText("Tatsächliche Wiederholungen: 1: 10 · 2: 8",{exact:true}).waitFor();
    await addSet.click();
    assert.equal((await state()).setLogs["bodyweight-01"][2],null);
    assert.deepEqual(writes,[]);
    await exactButton("Workout abschließen").click();
    await page.getByText("Workout gespeichert! +5 Arena-XP",{exact:true}).waitFor();
    assert.equal(writes.length,1);
    assert.deepEqual(writes[0].p_exercises,[{slug:"bodyweight-01",sets:3,weight_kg:null}]);
    assert.equal(await state(),null);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena actual reps "+mode+": confirmed reps survive reload, unknown reps remain blank, unchanged synthetic completion payload.");
  }
}finally{await browser.close();}
