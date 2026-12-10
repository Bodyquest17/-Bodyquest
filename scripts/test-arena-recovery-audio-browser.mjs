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
      window.bqAllowAudio=false;
      Object.defineProperty(navigator,"vibrate",{value:()=>{window.bqVibrations++;return true;}});
      window.AudioContext=class {
        state="suspended";currentTime=0;destination={};
        resume(){if(!window.bqAllowAudio)return Promise.reject(new Error("synthetic suspended audio"));this.state="running";return Promise.resolve()}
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
    let page;
    const startTime=Date.now();
    const clock=offset=>page.clock.setFixedTime(new Date(startTime+offset));
    const exactButton=(label)=>page.getByRole("button",{name:label,exact:true});
    const add=name=>page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})})
      .getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    const timer=()=>page.getByRole("region",{name:"Pausentimer",exact:true});
    const clockLabel=()=>timer().getByRole("timer");
    const startSet=name=>exactButton("Satz starten: "+name);
    const endSet=name=>exactButton("Satz beenden: "+name);
    const state=()=>page.evaluate(id=>JSON.parse(localStorage.getItem("bodyquest:arena-draft:v2:"+id)),uid);
    async function open(offset) {
      page=await context.newPage();
      page.setDefaultTimeout(10000);
      page.setDefaultNavigationTimeout(45000);
      await clock(offset);
      await page.goto(origin+"/arena");
    }
    await open(0);
    await add("Wandliegestütze");
    await page.getByLabel("Übungen suchen",{exact:true}).fill("Bankdrücken Langhantel");
    await add("Bankdrücken Langhantel");
    await exactButton("Workout starten").click();
    assert.equal(await page.locator("[data-bodyquest-resumable-rest-timer]").count(),1);
    assert.equal(await timer().getByRole("button",{name:"Signal am Pausenende",exact:true}).getAttribute("aria-pressed"),"false");
    assert.equal(await page.evaluate(()=>window.bqSounds),0);
    await timer().getByRole("button",{name:"Signal am Pausenende",exact:true}).click();
    await timer().getByText(/Ton blockiert/).waitFor();
    assert.equal(await page.evaluate(()=>window.bqSounds),0);
    await page.evaluate(()=>{window.bqAllowAudio=true});
    await timer().getByRole("button",{name:/Ton testen/}).click();
    await timer().getByText(/Ton bereit und für das Pausenende eingeschaltet/).waitFor();
    assert.equal(await page.evaluate(()=>window.bqSounds),1);
    await timer().getByRole("combobox").selectOption("45");
    await startSet("Wandliegestütze").click();
    await page.getByLabel("Tatsächliche Wiederholungen: Wandliegestütze",{exact:true}).fill("10");
    await endSet("Wandliegestütze").click();
    assert.equal((await state()).rest.deadline,startTime+45000);
    await exactButton("Gym").click();
    await exactButton("Zum Workout").waitFor();
    assert.equal(await page.locator("[data-bodyquest-resumable-rest-timer]").count(),1);
    assert.equal(await timer().evaluate(el=>getComputedStyle(el).position),"sticky");
    await clock(22000);
    await clockLabel().getByText("0:23",{exact:true}).waitFor();
    await clock(45100);
    await clockLabel().getByText("0:00",{exact:true}).waitFor();
    await page.waitForFunction(()=>window.bqSounds===2);
    await clock(47000);
    assert.equal(await page.evaluate(()=>window.bqSounds),2);
    assert.equal(await endSet("Wandliegestütze").count(),0);
    await exactButton("Zum Workout").click();
    await exactButton("Schritt für Schritt").click();
    await exactButton("Nächste Übung").click();
    await startSet("Bankdrücken Langhantel").click();
    await page.getByLabel("Tatsächliche Wiederholungen: Bankdrücken Langhantel",{exact:true}).fill("8");
    await page.getByLabel("Gewicht (kg): Bankdrücken Langhantel",{exact:true}).fill("80,5");
    await page.waitForFunction(id=>JSON.parse(localStorage.getItem("bodyquest:arena-draft:v2:"+id)).pending?.reps==="8",uid);
    await page.close();
    await open(48_000);
    await exactButton("Workout fortsetzen").click();
    await page.getByText("Übung 2 von 2",{exact:true}).waitFor();
    assert.equal(await page.getByLabel("Tatsächliche Wiederholungen: Bankdrücken Langhantel",{exact:true}).inputValue(),"8");
    assert.equal(await page.getByLabel("Gewicht (kg): Bankdrücken Langhantel",{exact:true}).inputValue(),"80.5");
    assert.equal((await state()).done["gym-02"],undefined);
    assert.deepEqual(writes,[]);
    await endSet("Bankdrücken Langhantel").click();
    await page.waitForFunction(id=>JSON.parse(localStorage.getItem("bodyquest:arena-draft:v2:"+id)).done?.["gym-02"]===1,uid);
    assert.equal((await state()).rest.deadline,startTime+93_000);
    await page.close();
    await open(96_000);
    await clockLabel().getByText("0:00",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.bqSounds),0);
    assert.deepEqual(writes,[]);
    await exactButton("Entwurf verwerfen").click();
    await exactButton("Entwurf löschen").click();
    await page.waitForFunction(id=>localStorage.getItem("bodyquest:arena-draft:v2:"+id)===null,uid);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena "+mode+": blocked and unlocked cue, pinned timestamp, closed/reopened active set and expired rest, no phantom completion.");
  }
}finally{await browser.close();}
