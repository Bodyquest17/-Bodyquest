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
      window.bqSounds=0;
      Object.defineProperty(navigator,"vibrate",{value:()=>{window.bqVibrations++;return true;}});
      window.AudioContext=class {
        state="suspended";currentTime=0;destination={};
        resume(){this.state="running";return Promise.resolve()}
        close(){return Promise.resolve()}
        createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}}}
        createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},disconnect(){},start(){window.bqSounds++},stop(){this.onended?.()}}}
      };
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
    page.setDefaultNavigationTimeout(30000);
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
    await page.getByLabel("Übungen suchen",{exact:true}).fill("Bankdrücken Langhantel");
    await page.locator("article").filter({has:page.getByRole("heading",{name:"Bankdrücken Langhantel",exact:true})})
      .getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    await exactButton("Workout starten").click();
    const logger=page.locator("[data-bodyquest-set-logger]");
    const reps=logger.getByLabel("Tatsächliche Wiederholungen: Wandliegestütze",{exact:true});
    const startSet=name=>exactButton("Satz starten: "+name);
    const endSet=name=>exactButton("Satz beenden: "+name);
    const names={home:"Wandliegestütze",gym:"Bankdrücken Langhantel"};
    const kg=logger.getByLabel("Gewicht (kg): "+names.gym,{exact:true});
    assert.equal(await reps.inputValue(),"");
    assert.equal(await endSet(names.home).count(),0);
    await timer.getByRole("combobox").selectOption("30");
    const sound=timer.getByRole("button",{name:"Signal am Pausenende",exact:true});
    const vibration=timer.getByRole("button",{name:"Vibration am Pausenende",exact:true});
    assert.equal(await sound.getAttribute("aria-pressed"),"false");
    assert.equal(await vibration.getAttribute("aria-pressed"),"false");
    await sound.click();
    await vibration.click();
    await startSet(names.home).click();
    assert.equal(await startSet(names.gym).isDisabled(),true);
    assert.equal(await timer.getByRole("combobox").isDisabled(),true);
    await reps.fill("0");
    assert.equal(await endSet(names.home).isDisabled(),true);
    await reps.fill("10");
    await endSet(names.home).click();
    assert.equal(await endSet(names.home).count(),0);
    await timer.getByRole("button",{name:"Anhalten",exact:true}).waitFor();
    assert.equal((await state()).done["bodyweight-01"],1);
    assert.equal((await state()).rest.deadline,startTime+30_000);
    await clock(30_100);
    await timeLabel.getByText("0:00",{exact:true}).waitFor();
    await page.getByText(/Als Nächstes: Wandliegestütze/).waitFor();
    await page.waitForFunction(()=>window.bqSounds===1&&window.bqVibrations===1);
    await clock(32_100);
    assert.equal(await page.evaluate(()=>window.bqSounds),1);
    assert.equal(await endSet(names.gym).count(),0);
    assert.equal(await endSet(names.home).count(),0);
    assert.equal((await state()).done["bodyweight-01"],1);
    await sound.click();
    await vibration.click();
    await startSet(names.gym).click();
    await kg.fill("80,5");
    await logger.getByLabel("Tatsächliche Wiederholungen: "+names.gym,{exact:true}).fill("8");
    await endSet(names.gym).click();
    await page.waitForFunction(id=>JSON.parse(sessionStorage.getItem("bodyquest:arena-draft:v1:"+id)).setLogs["gym-02"]?.[0]?.weightKg===80.5,uid);
    await page.reload();
    await exactButton("Workout fortsetzen").click();
    const gym=logger.filter({has:page.getByLabel("Gewicht (kg): "+names.gym,{exact:true})});
    await gym.getByText("Erfasste Sätze bearbeiten",{exact:true}).click();
    assert.equal(await gym.getByLabel("Gewicht (kg) · #1",{exact:true}).inputValue(),"80.5");
    assert.equal(await gym.getByLabel("Tatsächliche Wiederholungen · #1",{exact:true}).inputValue(),"8");
    await gym.getByLabel("Gewicht (kg) · #1",{exact:true}).fill("81,5");
    await gym.getByLabel("Tatsächliche Wiederholungen · #1",{exact:true}).fill("9");
    await gym.getByRole("button",{name:"Speichern · #1",exact:true}).click();
    await page.waitForFunction(id=>JSON.parse(sessionStorage.getItem("bodyquest:arena-draft:v1:"+id)).setLogs["gym-02"]?.[0]?.weightKg===81.5,uid);
    assert.deepEqual((await state()).setLogs["gym-02"][0],{reps:9,seconds:null,weightKg:81.5});
    assert.deepEqual(writes,[]);
    await startSet(names.home).click();
    await exactButton("Satz abbrechen").click();
    assert.equal((await state()).done["bodyweight-01"],1);
    await exactButton("Workout abschließen").click();
    await page.getByText("Workout gespeichert! +5 Arena-XP",{exact:true}).waitFor();
    assert.equal(writes.length,1);
    assert.deepEqual(writes[0].p_exercises,[{slug:"bodyweight-01",sets:1,weight_kg:null},{slug:"gym-02",sets:1,weight_kg:80.5}]);
    assert.equal(await state(),null);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena sets "+mode+": manual start/finish, optional one-shot cues, draft reps and weight edit, and unchanged mock RPC contract.");
  }
}finally{await browser.close();}
