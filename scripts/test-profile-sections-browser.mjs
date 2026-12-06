import assert from "node:assert/strict";
const { chromium, devices } = await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", backend="https://bq-fixture.invalid";
const uid="11111111-0000-4000-8000-000000000001";
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{bodyquest_profile_gender:"m"}};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of [["desktop",{viewport:{width:1360,height:850}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE"});
    const writes=[];
    let profile={id:uid,username:"Fixture",level:5,total_xp:1500,onboarding_done:true,goals_secondary:[],notifications:{},is_public:false,show_in_leaderboard:false,goal_primary:"abnehmen"};
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url()),p=url.pathname;
      if(url.origin===origin) return route.continue();
      if(url.origin!==backend) return route.abort();
      const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"*","access-control-allow-methods":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(p==="/rest/v1/profiles"){
        if(req.method()==="PATCH"){const update=req.postDataJSON();writes.push(update);profile={...profile,...update};}
        return route.fulfill({status:200,headers,json:profile});
      }
      if(p==="/auth/v1/user") return route.fulfill({status:200,headers,json:{...user}});
      if(p==="/rest/v1/bq_profile_social_links") return route.fulfill({status:200,headers,json:{}});
      return route.fulfill({status:200,headers,json:[]});
    });
    try {
      const page=await context.newPage();
      await page.goto(origin+"/profil");
      const nav=page.getByRole("navigation",{name:"Profilbereiche"});
      await nav.waitFor();
      assert.equal(await nav.getByRole("link").count(),6);
      const links=name=>nav.getByRole("link",{name,exact:true});
      const heading=name=>page.getByRole("heading",{name,exact:true});
      await heading("Übersicht").waitFor();
      assert.equal(await links("Übersicht").getAttribute("aria-current"),"location");
      assert.equal(await page.getByLabel("Benutzername",{exact:true}).isVisible(),false);
      assert.equal(await heading("Fortschrittsbilder (privat)").isVisible(),false);
      assert.equal(await page.getByRole("link",{name:"Meinen Fortschritt öffnen"}).isVisible(),true);
      assert.equal(await page.getByRole("button",{name:"Premium öffnen"}).isVisible(),true);

      await links("Über mich").click();
      await page.waitForURL(/#profile-preferences$/);
      await page.getByLabel("Benutzername",{exact:true}).fill("BodyQuest Test");
      assert.equal(await page.locator("#profile-gender").isVisible(),true);
      await links("Social Media").click();
      await page.getByLabel("Instagram",{exact:true}).fill("fixture_draft");
      await links("Ernährung").click();
      await page.getByLabel("Allergien",{exact:true}).fill("Fixture foods");
      await links("Privatsphäre").click();
      const ranking=page.getByRole("checkbox",{name:"In der Rangliste erscheinen"});
      await ranking.check();
      await links("Training").click();
      await heading("Fortschrittsbilder (privat)").waitFor();
      await page.getByLabel("Wunschgewicht",{exact:true}).fill("77");
      assert.equal(await ranking.isVisible(),false);
      await links("Social Media").click();
      assert.equal(await page.getByLabel("Instagram",{exact:true}).inputValue(),"fixture_draft");
      await links("Über mich").click();
      assert.equal(await page.getByLabel("Benutzername",{exact:true}).inputValue(),"BodyQuest Test");
      await links("Training").click();
      assert.equal(await page.getByLabel("Wunschgewicht",{exact:true}).inputValue(),"77");
      await page.goBack();
      await page.waitForURL(/#profile-preferences$/);
      await heading("Über mich").waitFor();
      await page.goForward();
      await page.waitForURL(/#profile-training$/);
      await heading("Training").waitFor();
      assert.equal(writes.length,0);

      if(name==="mobile"){
        await links("Übersicht").click();
        const selector=page.getByRole("combobox");
        const values = {
          en:["Profile sections","My profile","Overview"],
          tr:["Profil bölümleri","Profilim","Genel bakış"],
          ar:["أقسام الملف الشخصي","ملفي الشخصي","نظرة عامة"],
          fr:["Rubriques du profil","Mon profil","Vue d’ensemble"],
          es:["Secciones del perfil","Mi perfil","Resumen"],
          it:["Sezioni del profilo","Il mio profilo","Panoramica"],
          pl:["Sekcje profilu","Mój profil","Przegląd"],
          uk:["Розділи профілю","Мій профіль","Огляд"],
          ru:["Разделы профиля","Мой профиль","Обзор"],
          de:["Profilbereiche","Mein Profil","Übersicht"]
        };
        for(const [code,[navName,title,overview]] of Object.entries(values)){
          await selector.selectOption(code);
          const localizedNav=page.getByRole("navigation",{name:navName,exact:true});
          await page.getByRole("heading",{name:title,exact:true}).waitFor();
          assert.equal(await localizedNav.getAttribute("lang"),code);
          assert.equal(await localizedNav.getAttribute("dir"),code==="ar"?"rtl":"ltr");
          assert.equal(await localizedNav.getByRole("link",{name:overview,exact:true}).getAttribute("aria-current"),"location");
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
        }
        await links("Über mich").click();
        assert.equal(await page.getByLabel("Benutzername",{exact:true}).inputValue(),"BodyQuest Test");
        assert.equal(writes.length,0);
      }

      await links("Privatsphäre").click();
      assert.equal(await ranking.isChecked(),true);
      await page.getByRole("button",{name:"Änderungen speichern",exact:true}).click();
      await page.getByText("Gespeichert.",{exact:true}).waitFor();
      assert.equal(writes.length,1);
      assert.equal(writes[0].username,"BodyQuest Test");
      assert.equal(writes[0].allergies,"Fixture foods");
      assert.equal(writes[0].show_in_leaderboard,true);
      assert.equal(writes[0].is_public,false);
      assert.equal(Object.hasOwn(writes[0],"bodyquest_profile_gender"),false);

      for(const [anchor,area,visible] of [["profile-goal","Training","#profile-goal"],["profile-preferences","Über mich","#profile-gender"],["profile-social","Social Media","#profile-social"],["profile-privacy","Privatsphäre","#profile-privacy"],["profile-notifications","Privatsphäre","#profile-notifications"],["profile-gender","Über mich","#profile-gender"]]){
        await page.goto(origin+"/profil#"+anchor);
        await page.locator(visible).waitFor({state:"visible"});
        assert.equal(await links(area).getAttribute("aria-current"),"location");
        assert.equal(await page.evaluate(()=>{
          const scroll=document.querySelector("[data-bodyquest-member-scroll]");
          return scroll && scroll.scrollWidth<=scroll.clientWidth && document.documentElement.scrollWidth<=window.innerWidth;
        }),true);
      }
      console.log(name+": 6 profile areas, compact width, deep links, history, retained drafts, independent privacy and save passed");
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
