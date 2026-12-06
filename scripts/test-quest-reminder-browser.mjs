import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3040";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:8,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(new Date("2026-12-05T19:00:00+01:00").valueOf()/1000)+3600,user:authUser};
const day="2026-12-05";
const fixtureMissions=["open","rejected","pending","approved"].map((status,i)=>({
  id:"mission-"+i, mission_date:day, category:"kraft",title:"Quest "+i,description:"Testaufgabe",difficulty:1, xp:25,status,why:null,
}));
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const writes=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!["/rest/v1/rpc/get_today_missions","/rest/v1/rpc/get_my_rejection_notes"].includes(p)) writes.push(p);
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p==="/rest/v1/rpc/get_today_missions"?fixtureMissions:[];
      return route.fulfill({status:200,headers,json});
    });
    try {
      const page=await context.newPage();
      await page.clock.setFixedTime(new Date("2026-12-05T19:00:00+01:00"));
      await page.goto(origin+"/quests");
      const section=page.locator("#quest-reminder");
      const due=section.getByText("Heute sind noch 2 Quests offen.",{exact:true});
      await section.waitFor();
      await page.getByRole("heading",{name:"Quest 0",exact:true}).waitFor();
      assert.equal(await due.count(),0);
      assert.equal(await page.locator("#quest-reminder").count(),1);
      await page.locator("#quest-reminder > details > summary").click();
      await section.getByRole("checkbox",{name:"An offene Tagesquests erinnern"}).check();
      await section.getByLabel("Erinnerungszeit",{exact:true}).fill("20:00");
      await section.getByRole("button",{name:"Erinnerung speichern"}).click();
      assert.equal(await due.count(),0);
      await section.getByLabel("Erinnerungszeit",{exact:true}).fill("18:30");
      await section.getByRole("button",{name:"Erinnerung speichern"}).click();
      await due.waitFor();
      await section.getByRole("button",{name:"Für heute ausblenden"}).click();
      assert.equal(await due.count(),0);
      await page.reload();
      await page.getByRole("heading",{name:"Quest 0",exact:true}).waitFor();
      assert.equal(await due.count(),0);
      assert.equal(await section.getByText("· 18:30 Uhr",{exact:true}).isVisible(),true);
      await page.evaluate(id=>localStorage.removeItem("bodyquest:quest-reminder:v1:"+id),uid);
      await page.reload();
      await page.getByRole("heading",{name:"Quest 0",exact:true}).waitFor();
      await page.locator("#quest-reminder > details > summary").click();
      const weeklyOption=section.getByRole("checkbox",{name:"An die offene Wochenquest erinnern"});
      const dailyOption=section.getByRole("checkbox",{name:"An offene Tagesquests erinnern"});
      assert.equal(await weeklyOption.isChecked(),false);
      await weeklyOption.check();
      await section.getByRole("button",{name:"Erinnerung speichern"}).click();
      const weeklyLink=section.getByRole("link",{name:"Zur Wochenquest"});
      await weeklyLink.waitFor();
      assert.equal(await due.count(),0);
      await dailyOption.check();
      await section.getByRole("button",{name:"Erinnerung speichern"}).click();
      await due.waitFor();
      assert.equal(await weeklyLink.count(),1);
      await weeklyLink.click();
      await page.waitForURL(/#featured-weekly-quest$/);
      const weekly=page.getByRole("region",{name:"Quest der Woche",exact:true});
      await weekly.getByRole("button",{name:"Heute abhaken"}).click();
      await weeklyLink.waitFor({state:"detached"});
      assert.equal(await due.count(),1);
      await weekly.getByRole("button",{name:"Häkchen zurücknehmen"}).click();
      await weeklyLink.waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      if(name==="mobile"){
        const labels={
          en:"Save reminder",tr:"Hatırlatıcıyı kaydet",ar:"حفظ التذكير",fr:"Enregistrer le rappel",
          es:"Guardar recordatorio",it:"Salva promemoria",pl:"Zapisz przypomnienie",uk:"Зберегти нагадування",
          ru:"Сохранить напоминание",de:"Erinnerung speichern",
        };
        for(const [language,label] of Object.entries(labels)){
          await page.evaluate(language=>{
            localStorage.setItem("bodyquest.locale",language);
            window.dispatchEvent(new Event("bodyquest:locale"));
          },language);
          await section.getByRole("button",{name:label,exact:true}).waitFor();
          assert.equal(await section.getAttribute("lang"),language);
          assert.equal(await section.getAttribute("dir"),language==="ar"?"rtl":"ltr");
          if(language==="ar") await section.getByText("المهام اليومية المتبقية: ٢",{exact:true}).waitFor();
          assert.equal(await section.getByRole("checkbox").nth(0).isChecked(),true);
          assert.equal(await section.getByRole("checkbox").nth(1).isChecked(),true);
          assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
        }
        console.log("Quest reminder: 10 live language switches, RTL, preserved preferences and no overflow.");
      }
      assert.deepEqual(writes,[]);
      console.log("Quest-Erinnerung "+name+": Opt-in, Uhrzeit, offene Quests, Ausblenden, Tages- und Wochenquest gemeinsam, Abhaken entfernt Wochenhinweis, keine neuen Backend-Aufrufe.");
    } finally {await context.close();}
  }
} finally {await browser.close();}
