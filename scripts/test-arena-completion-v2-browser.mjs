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
    const sessionId="22a1b222-1200-4fc1-8c11-000000000022";
    const otherOwner="11111111-0000-0000-0000-000000000002";
    let persistedReceipt=null;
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
      if(p.endsWith("/arena_complete_session_v2")){
        const payload=req.postDataJSON();
        writes.push(payload);
        const receipt={saved:true,owner_id:uid,attempt_id:payload.p_idempotency,id:sessionId,session_id:sessionId,
          detail_version:2,exercise_count:1,set_count:1,xp_awarded:0,completed_at:"2026-12-10T08:01:00Z"};
        if(writes.length===1)return route.fulfill({status:503,headers,json:{message:"synthetic connection failure"}});
        if(writes.length===2)return route.fulfill({status:200,headers,json:{...receipt,owner_id:otherOwner}});
        persistedReceipt={id:sessionId,user_id:uid,exercise_count:1,xp_awarded:0,completed_at:receipt.completed_at,set_details:payload.p_exercises};
        return route.fulfill({status:200,headers,json:receipt});
      }
      if(p.endsWith("/arena_complete_session"))throw Error("V2 attempted a legacy fallback");
      if(p.endsWith("/rest/v1/arena_sessions")){
        assert.equal(url.searchParams.get("user_id"),"eq."+uid);
        assert.match(url.searchParams.get("select"),/set_details/);
        return route.fulfill({status:200,headers,json:persistedReceipt?[persistedReceipt,
          {...persistedReceipt,id:"22a1b222-1200-4fc1-8c11-000000000033",user_id:otherOwner,set_details:[{slug:"bodyweight-01",sets:[{reps:77}]}]}]:[]});
      }
      else if(req.method()!=="GET")assert.equal(p,"/rest/v1/rpc/arena_has_access");
      return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:
        p.endsWith("/arena_has_access")?false:p.endsWith("/arena_complete_session")?{xp_awarded:0}:[]});
    });
    let page=await context.newPage();
    const configure=()=>{page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(45000);};
    configure();
    const button=name=>page.getByRole("button",{name,exact:true});
    const verifyText=text=>page.waitForFunction(value=>document.getElementById("arena-finish-feedback")?.textContent?.trim()===value,text);
    await page.goto(origin+"/arena");
    await page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})})
      .getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    await button("Workout starten").click();
    await button("Satz starten: Wandliegestütze").click();
    await page.getByLabel("Tatsächliche Wiederholungen: Wandliegestütze",{exact:true}).fill("9");
    await button("Satz beenden: Wandliegestütze").click();
    await button("Workout abschließen").click();
    await verifyText("Speichern nicht bestätigt. Prüfe deine Verbindung und versuch es erneut. Dein Workout bleibt als Entwurf geöffnet.");
    const id="bodyquest:arena-draft:v2:"+uid;
    assert.equal(writes.length,1);
    assert.deepEqual(writes[0].p_exercises,[{slug:"bodyweight-01",sets:[{reps:9}]}]);
    assert.equal(writes[0].p_expected_owner,uid);
    const frozen=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).completionAttempt,id);
    assert.equal(frozen.key,writes[0].p_idempotency);
    await page.close();
    page=await context.newPage();configure();
    await page.goto(origin+"/arena");
    await button("Workout fortsetzen").click();
    await page.getByText(/Dieser Abschluss wird unverändert erneut gesendet/).waitFor();
    assert.equal(await button("Satz starten: Wandliegestütze").isDisabled(),true);
    await button("Workout abschließen").click();
    await verifyText("Speichern nicht eindeutig bestätigt. Versuche denselben Abschluss erneut; dein Entwurf bleibt erhalten.");
    assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).completionAttempt.key,id),frozen.key);
    await button("Workout abschließen").click();
    await page.getByText("Workout gespeichert!",{exact:true}).waitFor();
    assert.deepEqual(writes,[writes[0],writes[0],writes[0]]);
    await page.waitForFunction(key=>localStorage.getItem(key)===null,id);
    await page.getByText("Erfasste Sätze anzeigen",{exact:true}).click();
    await page.getByText("9 Wdh.",{exact:true}).waitFor();
    assert.equal(await page.getByText("77 Wdh.",{exact:true}).count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena V2 "+mode+": frozen owner-local request across reopen, reject mismatched receipt, clear only the matching draft, show one owner's real sets.");
  }
}finally{await browser.close();}
