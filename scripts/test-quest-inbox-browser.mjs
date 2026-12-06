import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3014",fixture="https://bq-fixture.invalid";
const account=n=>`11111111-0000-0000-0000-${String(n).padStart(12,"0")}`;
const missionId=n=>`22222222-0000-0000-0000-${String(n).padStart(12,"0")}`;
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:680}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE"});
    const sessionFor=id=>({access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",
      expires_at:Math.floor(Date.now()/1000)+3600,user:{id,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{}}});
    const owner=account(1), other=account(2);
    let status="pending", fail=false, sent=0;
    await context.addInitScript(s=>{
      const key="sb-bq-fixture-auth-token";
      if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(s));
    },sessionFor(owner));
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname, method=req.method();
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(method==="OPTIONS") return route.fulfill({status:204,headers});
      const json=(out,status=200)=>route.fulfill({status,headers,json:out});
      if(p==="/rest/v1/profiles") {
        const id=url.searchParams.get("id")?.replace(/^eq\./,"");
        return json({id,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:1});
      }
      if(p==="/rest/v1/daily_missions") {
        assert.equal(method,"GET");
        assert.match(url.searchParams.get("user_id")??"",/^eq\./);
        assert.equal(url.searchParams.get("select"),"id,mission_date,title,status");
        if(fail)return json({message:"Fixture unavailable"},503);
        const id=url.searchParams.get("user_id")?.replace(/^eq\./,"");
        return json(id===owner?[
          {id:missionId(1),mission_date:"2026-12-03",title:"Erste Testmission",status},
          {id:missionId(2),mission_date:"2026-12-01",title:"Abgeschlossene Testmission",status:"done"},
          {id:missionId(3),mission_date:"2026-11-30",title:"Offene Testmission",status:"open"},
        ]:[{id:missionId(1),mission_date:"2026-12-03",title:"Andere Testmission",status}]);
      }
      if(p.endsWith("/get_today_missions")) return json([]);
      if(p.endsWith("/goal_progress")) return json(null);
      if(method==="POST") sent++;
      return json([]);
    });
    const page=await context.newPage();
    await page.goto(origin+"/dashboard");
    await page.getByRole("link",{name:"Mitteilungen öffnen"}).click();
    await page.getByRole("heading",{name:"Mitteilungen",exact:true}).waitFor();
    await page.getByRole("button",{name:"Ungelesen (2)",exact:true}).waitFor();
    await page.getByRole("link",{name:/Nachweis in Prüfung/}).waitFor();
    const switchLocale=language=>page.evaluate(language=>{
      localStorage.setItem("bodyquest.locale",language);
      window.dispatchEvent(new Event("bodyquest:locale"));
    },language);
    const inbox=page.locator("[data-bodyquest-inbox-locale]");
    await page.getByLabel("Nach Missionsstatus filtern").selectOption("pending");
    const localized={
      en:["Notifications","Submission under review"],tr:["Bildirimler","Kanıt inceleniyor"],ar:["الإشعارات","الإثبات قيد المراجعة"],
      fr:["Notifications","Justificatif en cours de vérification"],es:["Notificaciones","Prueba en revisión"],
      it:["Notifiche","Prova in revisione"],pl:["Powiadomienia","Potwierdzenie w trakcie weryfikacji"],
      uk:["Сповіщення","Підтвердження на перевірці"],ru:["Уведомления","Подтверждение на проверке"],de:["Mitteilungen","Nachweis in Prüfung"],
    };
    for(const [language,[heading,label]] of Object.entries(localized)){
      await switchLocale(language);
      await inbox.getByRole("heading",{name:heading,exact:true}).waitFor();
      assert.equal(await inbox.getAttribute("lang"),language);
      assert.equal(await inbox.getAttribute("dir"),language==="ar"?"rtl":"ltr");
      assert.equal(await inbox.locator("select").inputValue(),"pending");
      await inbox.getByRole("list").getByText(label,{exact:true}).waitFor();
      assert.equal(await inbox.getByText("Abgeschlossene Testmission",{exact:true}).count(),0);
      assert.equal(await inbox.getByText("Erste Testmission",{exact:true}).isVisible(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      if(language==="ar"){
        await inbox.getByRole("button",{name:"غير مقروءة (١)",exact:true}).waitFor();
        assert.match(await inbox.locator("time").textContent(),/٢٠٢٦/);
      }
    }

    const filter=page.getByLabel("Nach Missionsstatus filtern");
    await filter.selectOption("pending");
    await page.getByRole("button",{name:"Ungelesen (1)",exact:true}).waitFor();
    assert.equal(await page.getByText("Abgeschlossene Testmission",{exact:true}).count(),0);
    await page.getByRole("button",{name:"Ungelesen (1)",exact:true}).click();
    await page.getByRole("button",{name:"Auswahl als gelesen markieren"}).click();
    await page.getByText("Keine ungelesenen Mitteilungen für diesen Status.").waitFor();
    assert.equal(await page.locator(":focus").innerText(),"Ungelesen (0)");
    await filter.selectOption("all");
    await page.getByRole("button",{name:"Ungelesen (1)",exact:true}).waitFor();
    await page.getByText("Abgeschlossene Testmission",{exact:true}).waitFor();
    assert.equal(await page.getByText("Offene Testmission",{exact:true}).count(),0);
    assert.equal(await page.getByRole("link",{name:"Trink-Erinnerung einstellen"}).getAttribute("href"),"/health#health-water-reminder");
    await page.getByRole("button",{name:"Alle als gelesen markieren"}).click();
    await page.getByText("Keine ungelesenen Mitteilungen.").waitFor();
    await page.reload();
    await page.getByRole("button",{name:"Ungelesen (0)",exact:true}).waitFor();
    status="rejected";
    await page.getByRole("button",{name:"Aktualisieren"}).click();
    await page.getByRole("button",{name:"Ungelesen (1)",exact:true}).waitFor();
    const card=page.getByRole("link",{name:/Nachweis abgelehnt/});
    assert.equal(await card.getAttribute("href"),"/quests#quest-history");
    await page.getByRole("button",{name:"Alle als gelesen markieren"}).click();
    fail=true;
    await page.getByRole("button",{name:"Aktualisieren"}).click();
    await page.getByRole("alert").getByText("Missionen konnten gerade nicht aktualisiert werden.").waitFor();
    await card.waitFor();
    fail=false;
    await page.evaluate(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),sessionFor(other));
    await page.reload();
    await page.getByText("Andere Testmission",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Ungelesen (1)",exact:true}).waitFor();
    assert.equal(await page.getByText("Erste Testmission",{exact:true}).count(),0);
    assert.equal(sent,0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await context.close();
    console.log(`Inbox fixture ${mode}: dashboard entry, status, read state, account separation, refresh error, no sending.`);
  }
} finally { await browser.close(); }
