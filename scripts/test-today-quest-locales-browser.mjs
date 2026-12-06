import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const missions=["open","open","open","open","done","pending"].map((status,i)=>({id:"fixture-"+i,mission_date:"2026-12-06",category:"kraft",title:"Fixture "+i,description:"Unverändert",difficulty:1,xp:5,status,why:null}));
const labels={de:["Deine Tagesquests","Offen"],en:["Your daily quests","Open"],tr:["Günlük görevlerin","Açık"],ar:["مهامك اليومية","مفتوحة"],fr:["Tes quêtes du jour","Ouvertes"],
  es:["Tus retos diarios","Abiertos"],it:["Le tue sfide di oggi","Aperte"],pl:["Twoje zadania na dziś","Otwarte"],uk:["Твої завдання на сьогодні","Відкриті"],ru:["Твои задания на сегодня","Открытые"]};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE"});
    let unavailable=true,empty=false;
    const writes=[];
    await context.addInitScript(s=>{
      if(!localStorage.getItem("bodyquest.locale"))localStorage.setItem("bodyquest.locale","de");
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
    },session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==fixture)return route.abort();
      const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&p!=="/rest/v1/rpc/get_today_missions")writes.push(p);
      if(p.endsWith("/get_today_missions")){
        return route.fulfill(unavailable?{status:503,headers,json:{message:"Fixture unavailable"}}:{status:200,headers,json:empty?[]:missions});
      }
      return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:[]});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(9000);
    await page.goto(origin+"/quests");
    const shell=page.locator("[data-bodyquest-daily-quest-locale]");
    const chooseLanguage=language=>page.evaluate(language=>{
      localStorage.setItem("bodyquest.locale",language);
      window.dispatchEvent(new Event("bodyquest:locale"));
    },language);
    await shell.getByRole("button",{name:"Erneut versuchen",exact:true}).waitFor();
    await chooseLanguage("en");
    await shell.getByText("Today’s quests couldn’t be loaded.",{exact:true}).waitFor();
    unavailable=false;
    await shell.getByRole("button",{name:"Try again",exact:true}).click();
    await shell.getByRole("button",{name:"Show more quests",exact:true}).click();
    assert.equal(await shell.getByRole("listitem").count(),4);
    await shell.getByRole("button",{name:"Under review 1",exact:true}).click();
    await shell.getByText("Fixture 5",{exact:true}).waitFor();
    assert.equal(await shell.getByRole("listitem").count(),1);
    for(const [language,[heading,open]] of Object.entries(labels)){
      await chooseLanguage(language);
      await shell.getByRole("heading",{name:heading,exact:true}).waitFor();
      assert.equal(await shell.getAttribute("lang"),language);
      assert.equal(await shell.getAttribute("dir"),language==="ar"?"rtl":"ltr");
      assert.equal(await shell.locator('button[aria-pressed="true"]').count(),1);
      assert.equal(await shell.getByRole("listitem").count(),1);
      assert.equal(await shell.getByText("Fixture 5",{exact:true}).isVisible(),true);
      const n=language==="ar"?"٤":"4";
      await shell.getByRole("button",{name:open+" "+n,exact:true}).waitFor();
      if(language==="ar")assert.match(await shell.getByRole("progressbar").getAttribute("aria-valuetext"),/١.*٦/);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    }
    empty=true;
    await page.reload();
    await shell.getByText("На сегодня заданий нет",{exact:true}).waitFor();
    assert.deepEqual(writes,[]);
    console.log("Daily quests "+mode+": retry, list, status selection & progress in 10 locales, Arabic RTL and numbers, empty state.");
    await context.close();
  }
}finally{await browser.close();}
