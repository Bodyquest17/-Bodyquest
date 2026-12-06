import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const missions=[
  {id:"11111111-0000-0000-0000-000000000002",mission_date:"2026-12-03",title:"Fixture December",xp:11,status:"done"},
  {id:"11111111-0000-0000-0000-000000000003",mission_date:"2026-11-18",title:"Fixture November",xp:7,status:"pending"},
];
const labels={de:["Verlauf","Kalender öffnen"],en:["History","Open calendar"],tr:["Geçmiş","Takvimi aç"],ar:["السجل","فتح التقويم"],fr:["Historique","Ouvrir le calendrier"],
  es:["Historial","Abrir el calendario"],it:["Cronologia","Apri il calendario"],pl:["Historia","Otwórz kalendarz"],uk:["Історія","Відкрити календар"],ru:["История","Открыть календарь"]};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE"});
    let unavailable=true;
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
      if(p.endsWith("/daily_missions")&&url.searchParams.get("select")==="id,mission_date,title,status,xp"){
        assert.equal(url.searchParams.get("user_id"),"eq."+uid);
        return route.fulfill(unavailable?{status:503,headers,json:{message:"Fixture unavailable"}}:{status:200,headers,json:missions});
      }
      return route.fulfill({status:200,headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:[]});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(9000);
    await page.goto(origin+"/quests#quest-history");
    const its=page.locator("#quest-history");
    const switchLocale=language=>page.evaluate(language=>{
      localStorage.setItem("bodyquest.locale",language);
      window.dispatchEvent(new Event("bodyquest:locale"));
    },language);
    await its.getByRole("alert").waitFor();
    await switchLocale("en");
    await its.getByText("History couldn’t be loaded.",{exact:true}).waitFor();
    unavailable=false;
    await its.getByRole("button",{name:"Try again",exact:true}).click();
    const history=page.locator("[data-bodyquest-history-locale]");
    await history.getByText("Fixture December",{exact:true}).waitFor();
    await history.getByText("Open calendar",{exact:true}).click();
    await history.getByRole("button",{name:"Older month",exact:true}).click();
    await history.getByText("Fixture November",{exact:true}).waitFor();
    for(const [language,[heading,calendar]] of Object.entries(labels)){
      await switchLocale(language);
      await history.getByRole("heading",{name:heading,exact:true}).waitFor();
      assert.equal(await history.getAttribute("lang"),language);
      assert.equal(await history.getAttribute("dir"),language==="ar"?"rtl":"ltr");
      await history.getByText(calendar,{exact:true}).waitFor();
      await history.getByText("Fixture November",{exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      if(language==="ar"){
        const month=history.locator("[data-bodyquest-history-calendar]");
        await month.getByText(/نوفمبر.*٢٠٢٦/).waitFor();
        await history.getByText("اليوم ٢ من ٢",{exact:true}).waitFor();
        const flip=history.getByRole("button",{name:"يوم أحدث",exact:true}).locator("svg");
        assert.match(await flip.getAttribute("class"),/rotate-180/);
      }
    }
    await switchLocale("de");
    await history.getByRole("button",{name:"In Prüfung",exact:true}).click();
    await history.getByText("Tag 1 von 1",{exact:true}).waitFor();
    await history.getByRole("button",{name:"Abgelehnt",exact:true}).click();
    await history.getByText("Keine Missionen mit diesem Status",{exact:true}).waitFor();
    assert.deepEqual(writes,[]);
    console.log("Quest history "+mode+": retry, calendar and filter, 10 locale changes, preserved selection, Arabic layout and digits.");
    await context.close();
  }
}finally{await browser.close();}
