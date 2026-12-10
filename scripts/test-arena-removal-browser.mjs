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
    page.setDefaultTimeout(10000);
    const exactButton=(label)=>page.getByRole("button",{name:label,exact:true});
    const card=name=>page.locator("article").filter({has:page.getByRole("heading",{name,exact:true})});
    const add=name=>card(name).getByRole("button",{name:"+ Zum Workout",exact:true}).click();
    const addSet=async name=>{await exactButton("Satz starten: "+name).click();await exactButton("Satz beenden: "+name).click();};
    const weight=name=>page.getByRole("spinbutton",{name:"Gewicht in kg: "+name,exact:true});
    const draft=()=>page.evaluate(id=>JSON.parse(sessionStorage.getItem("bodyquest:arena-draft:v1:"+id)),uid);
    const removed="Brustpresse", kept="Bankdrücken Langhantel";
    await page.goto(origin+"/arena?category=gym",{waitUntil:"domcontentloaded"});
    await add(removed);
    await add(kept);
    await exactButton("Workout starten").click();
    for(const [name,kg] of [[removed,"30"],[kept,"45"]]){
      await addSet(name);
      await weight(name).fill(kg);
    }
    await page.locator("[data-bodyquest-exercise-energy]").first().locator("summary").click();
    await page.getByLabel("Tatsächliche Zeit für Brustpresse (Sek.)",{exact:true}).fill("75");
    await page.locator("[data-bodyquest-exercise-energy]").nth(1).locator("summary").click();
    await page.getByLabel("Tatsächliche Zeit für Bankdrücken Langhantel (Sek.)",{exact:true}).fill("95");
    await page.getByText(/2 von 2 absolvierten Übungen mit Zeit/).waitFor();
    await exactButton("Zur Übungsauswahl").click();
    const remove=mode==="desktop"
      ?exactButton(removed+" ×")
      :card(removed).getByRole("button",{name:"Entfernen",exact:true});
    await remove.click();
    await add(removed);
    await exactButton("Workout fortsetzen").click();
    await page.getByText("1 Satz erfasst · 1 von 2 Übungen",{exact:true}).waitFor();
    assert.equal(await weight(removed).inputValue(),"");
    assert.equal(await weight(kept).inputValue(),"45");
    assert.equal(await exactButton("Einen Satz abziehen: "+removed).isDisabled(),true);
    assert.deepEqual((await draft()).done,{"gym-02":1});
    assert.deepEqual((await draft()).weights,{"gym-02":"45"});
    assert.deepEqual((await draft()).times,{"gym-02":95});
    await page.reload();
    await exactButton("Workout fortsetzen").click();
    await page.getByText("1 Satz erfasst · 1 von 2 Übungen",{exact:true}).waitFor();
    assert.equal(await weight(removed).inputValue(),"");
    assert.equal(await weight(kept).inputValue(),"45");
    assert.deepEqual(writes,[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    await context.close();
    console.log("Arena exercise removal "+mode+": only the removed exercise loses sets, weight and time; re-adding and reloading preserves that state.");
  }
}finally{await browser.close();}
