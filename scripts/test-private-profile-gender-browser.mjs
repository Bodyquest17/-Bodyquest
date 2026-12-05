import assert from "node:assert/strict";
const { chromium, devices } = await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3979";
const backend="https://bq-fixture.invalid";
const ids=["11111111-0000-4000-8000-000000000001","11111111-0000-4000-8000-000000000002"];
const users=ids.map(id=>({id,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{fixture_name:"kept"}}));
const options=[["desktop",{viewport:{width:1360,height:850}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]];
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of options){
    const members=structuredClone(users);
    const writes=[];
    let fail=false;
    async function start(index){
      const ctx=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
      const token="fixture-token-"+index;
      const session={access_token:token,refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:users[index]};
      await ctx.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
      await ctx.route("**/*",route=>{
        const req=route.request(),url=new URL(req.url()),p=url.pathname;
        if(url.origin===origin) return route.continue();
        if(url.origin!==backend) return route.abort();
        const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"*","access-control-allow-methods":"*"};
        if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
        if(p==="/auth/v1/user"){
          assert.equal(req.headers().authorization,"Bearer "+token);
          if(req.method()==="PUT"){
            if(fail) return route.fulfill({status:422,headers,json:{message:"Fixture save failure"}});
            const data=req.postDataJSON().data;
            assert.deepEqual(Object.keys(data),["bodyquest_profile_gender"]);
            writes.push([index,data.bodyquest_profile_gender]);
            if(data.bodyquest_profile_gender===null) delete members[index].user_metadata.bodyquest_profile_gender;
            else members[index].user_metadata.bodyquest_profile_gender=data.bodyquest_profile_gender;
          }
          return route.fulfill({status:200,headers,json:members[index]});
        }
        const json=p==="/rest/v1/profiles"?{
          id:ids[index],username:"Fixture",level:5,total_xp:1500,onboarding_done:true,goals_secondary:[],notifications:{},is_public:true,show_in_leaderboard:true,sex:"w",
        }:[];
        if(req.method()!=="GET") assert(p.startsWith("/storage/"),"No unrelated profile/ranking writes");
        return route.fulfill({status:200,headers,json});
      });
      const page=await ctx.newPage();
      await page.goto(origin+"/profil#profile-preferences");
      const select=page.getByLabel("Geschlecht (optional)",{exact:true});
      await select.locator("option").last().waitFor({state:"attached"});
      const save=page.getByRole("button",{name:"Geschlecht speichern",exact:true});
      return {ctx,page,select,save};
    }
    const a=await start(0);
    assert.equal(await a.select.inputValue(),"");
    await a.select.selectOption("d");
    assert.equal(writes.length,0);
    fail=true;
    await a.save.click();
    await a.page.getByRole("alert").getByText(/konnte nicht geladen oder gespeichert/).waitFor();
    assert.equal(writes.length,0);
    fail=false;
    await a.save.click();
    await a.page.getByRole("status").getByText("Gespeichert.",{exact:true}).waitFor();
    assert.deepEqual(writes,[[0,"d"]]);
    await a.ctx.close();
    const b=await start(1);
    assert.equal(await b.select.inputValue(),"");
    await b.ctx.close();
    const reopened=await start(0);
    await reopened.page.waitForFunction(()=>document.querySelector("#profile-gender")?.value==="d");
    await reopened.select.selectOption("");
    await reopened.save.click();
    await reopened.page.getByRole("status").getByText("Gespeichert.",{exact:true}).waitFor();
    assert.deepEqual(writes,[[0,"d"],[0,null]]);
    assert.equal(members[0].user_metadata.fixture_name,"kept");
    assert.equal(Object.hasOwn(members[0].user_metadata,"bodyquest_profile_gender"),false);
    assert.equal(await reopened.page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    await reopened.ctx.close();
    console.log(name+": optional, failure/retry, account-synced, another account isolated, removal and public profile unchanged");
  }
} finally { await browser.close(); }
