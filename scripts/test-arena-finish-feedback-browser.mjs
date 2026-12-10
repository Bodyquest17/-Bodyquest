import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [mode,device] of [["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE"});
    const writes=[];
    let releaseFirst;
    const waitFirst=new Promise(resolve=>{releaseFirst=resolve;});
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
    await context.route("**/*",async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==fixture)return route.abort();
      const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(p.endsWith("/arena_complete_session")){
        writes.push(req.postDataJSON());
        if(writes.length===1){
          await waitFirst;
          return route.fulfill({status:404,headers,json:{code:"PGRST202",message:"Synthetic unavailable function"}});
        }
      }
      else if(req.method()!=="GET")assert.equal(p,"/rest/v1/rpc/arena_has_access");
      return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:
        p.endsWith("/arena_has_access")?false:p.endsWith("/arena_complete_session")?{xp_awarded:0}:[]});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(45000);
    const button=name=>page.getByRole("button",{name,exact:true});
    await page.goto(origin+"/arena");
    await page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})})
      .getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    await button("Workout starten").click();
    await button("Satz starten: Wandliegestütze").click();
    const verifyText=text=>page.waitForFunction(value=>document.getElementById("arena-finish-feedback")?.textContent?.trim()===value,text);
    assert.equal(await button("Workout abschließen").isDisabled(),true);
    await verifyText("Beende oder brich zuerst den laufenden Satz ab.");
    assert.deepEqual(writes,[]);
    await button("Satz beenden: Wandliegestütze").click();
    await button("Workout abschließen").evaluate(el=>{el.click();el.click();});
    await button("Workout wird gespeichert …").waitFor();
    assert.equal(await button("Workout wird gespeichert …").isDisabled(),true);
    await verifyText("Workout wird gespeichert …");
    await page.waitForFunction(()=>document.querySelector("#arena-finish-feedback")!==null);
    for(let i=0;i<30&&writes.length===0;i++)await new Promise(r=>setTimeout(r,25));
    assert.equal(writes.length,1);
    releaseFirst();
    await verifyText("Das Speichern ist gerade nicht verfügbar. Versuch es später erneut. Dein Workout bleibt als Entwurf geöffnet.");
    const id="bodyquest:arena-draft:v2:"+uid;
    assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).done["bodyweight-01"],id),1);
    await button("Workout abschließen").click();
    await page.getByText("Workout gespeichert!",{exact:true}).waitFor();
    assert.equal(writes.length,2);
    assert.deepEqual(writes[1],writes[0]);
    assert.deepEqual(writes[0].p_exercises,[{slug:"bodyweight-01",sets:1,weight_kg:null}]);
    assert.ok(writes[0].p_idempotency);
    await page.waitForFunction(key=>localStorage.getItem(key)===null,id);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena finish "+mode+": active-set hint; duplicate clicks suppressed; server error preserves draft; same retry key; success without zero-XP claim.");
  }
}finally{await browser.close();}
