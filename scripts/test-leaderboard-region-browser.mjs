import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3052";
assert.equal(new URL(origin).hostname,"127.0.0.1","Local synthetic fixture only");
const backend="https://bq-fixture.invalid";
const enabled=process.env.BODYQUEST_TEST_REGION_ON==="1";
const uid="11111111-0000-4000-8000-000000000001";
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [mode,device] of [["desktop",{viewport:{width:1280,height:900}}],["mobile",devices["Pixel 7"]]]){
    const context=await browser.newContext(device);
    const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{}}};
    await context.addInitScript(value=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(value)),session);
    const regionRequests=[];
    let settings=null,profileShared=true;
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==backend)return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(p==="/rest/v1/profiles")return route.fulfill({status:200,headers,json:{
        id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],notifications:{},level:4,total_xp:600,
        is_public:profileShared,show_in_leaderboard:profileShared,
      }});
      if(p==="/rest/v1/rpc/get_bodyquest_leaderboard")return route.fulfill({status:200,headers,json:[{user_id:uid,username:"Fixture",level:4,total_xp:600,avatar_url:null}]});
      if(p.endsWith("/bq_get_my_leaderboard_region")){
        regionRequests.push([p,req.postDataJSON()]);
        return route.fulfill({status:200,headers,json:settings?[settings]:[]});
      }
      if(p.endsWith("/bq_set_my_leaderboard_region")){
        const body=req.postDataJSON();
        regionRequests.push([p,body]);
        settings=body.p_region_code?{region_code:body.p_region_code,share_region:body.p_share_region}:null;
        return route.fulfill({status:200,headers,json:null});
      }
      if(p.endsWith("/bq_get_athlete_leaderboard_region")){
        regionRequests.push([p,req.postDataJSON()]);
        return route.fulfill({status:200,headers,json:settings?.share_region&&profileShared?[{region_code:settings.region_code}]:[]});
      }
      return route.fulfill({status:200,headers,json:[]});
    });
    try {
      const page=await context.newPage();
      await page.goto(origin+"/profil");
      await page.getByText("Fixture",{exact:true}).first().waitFor();
      const editor=page.getByRole("region",{name:"Bundesland im Athletenprofil"});
      if(!enabled){
        assert.equal(await editor.count(),0);
        await page.goto(origin+"/leaderboard/"+uid);
        await page.getByRole("heading",{name:"Fixture",exact:true}).waitFor();
        assert.equal(await page.locator("[data-bodyquest-leaderboard-region]").count(),0);
        assert.equal(regionRequests.length,0);
        console.log(`Region ${mode} build default-off: no editor, display or Region RPC.`);
        continue;
      }
      await editor.waitFor();
      const input=editor.getByRole("combobox",{name:"Bundesland (freiwillig)"});
      const share=editor.getByRole("checkbox");
      await input.waitFor();
      assert.equal(await input.locator("option").count(),17);
      assert.equal(await share.isChecked(),false);
      await input.selectOption("NW");
      assert.equal(await share.isChecked(),false);
      const save=editor.getByRole("button",{name:"Bundesland speichern"});
      await save.click();
      await editor.getByText("Bundesland privat gespeichert.",{exact:true}).waitFor();
      assert.deepEqual(settings,{region_code:"NW",share_region:false});
      await share.check();
      await save.click();
      await editor.getByText(/für die Ranglistenanzeige freigegeben/).waitFor();
      assert.deepEqual(settings,{region_code:"NW",share_region:true});
      await page.goto(origin+"/leaderboard/"+uid);
      await page.getByText("Bundesland: Nordrhein-Westfalen",{exact:true}).waitFor();
      await page.goto(origin+"/profil");
      await share.waitFor();
      assert.equal(await share.isChecked(),true);
      await input.selectOption("BE");
      assert.equal(await share.isChecked(),false,"a different region needs a fresh opt-in");
      await save.click();
      await editor.getByText("Bundesland privat gespeichert.",{exact:true}).waitFor();
      await page.goto(origin+"/leaderboard/"+uid);
      await page.getByRole("heading",{name:"Fixture",exact:true}).waitFor();
      assert.equal(await page.locator("[data-bodyquest-leaderboard-region]").count(),0);
      profileShared=false;
      await page.goto(origin+"/profil");
      await share.waitFor();
      assert.equal(await share.isDisabled(),true,"profile flags required at editor");
      await input.selectOption("");
      await save.click();
      await editor.getByText("Bundesland gelöscht.",{exact:true}).waitFor();
      assert.equal(settings,null);
      assert.deepEqual(regionRequests.filter(([path])=>path.endsWith("_set_my_leaderboard_region")).map(([,body])=>body),[
        {p_region_code:"NW",p_share_region:false},{p_region_code:"NW",p_share_region:true},
        {p_region_code:"BE",p_share_region:false},{p_region_code:null,p_share_region:false},
      ]);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      console.log(`Region ${mode} enabled fixture: private default, 16 options, explicit fresh opt-in, no private display, flags, deletion and minimal payload verified.`);
    } finally {await context.close();}
  }
} finally {await browser.close();}
