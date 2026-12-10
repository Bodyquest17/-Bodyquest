import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3040";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const alt="11111111-0000-0000-0000-000000000002";
const tokenKey="sb-bq-fixture-auth-token";
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

async function run(label,device,locked=false){
  const context=await browser.newContext({...device,locale:"de-DE",reducedMotion:"reduce"});
  const writes=[];
  let owner=uid;
  try {
    await context.addInitScript(({tokenKey,session})=>{
      if(!localStorage.getItem(tokenKey)) localStorage.setItem(tokenKey,JSON.stringify(session));
    },{tokenKey,session});
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!p.endsWith("/arena_has_access"))writes.push(p);
      const profile={id:owner,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:locked?7:2};
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?{...authUser,id:owner}:p.endsWith("/arena_has_access")?!locked:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/arena");
    const picker=page.locator("#arena-workout-templates");
    const personal=page.getByRole("region",{name:"Meine Workout-Kopien",exact:true});
    const editor=page.getByRole("form",{name:"Workout-Kopie bearbeiten",exact:true});
    const saved=personal.getByRole("list",{name:"Gespeicherte Workout-Kopien"});
    async function open(){
      await picker.locator(":scope > summary").click();
      await personal.waitFor();
    }
    await open();
    await picker.getByLabel("Vorlage wählen",{exact:true}).selectOption("home-express");
    await personal.getByRole("button",{name:"Vorlage als Kopie speichern"}).click();
    await editor.getByLabel("Name der Kopie",{exact:true}).fill("Frühes Training");
    await editor.getByLabel("Sätze: Wandliegestütze",{exact:true}).fill("4");
    await editor.getByLabel("Wiederholungen: Wandliegestütze",{exact:true}).fill("6–8");
    await editor.getByRole("button",{name:"Wandliegestütze nach oben",exact:true}).click();
    await editor.getByLabel("Weitere Übung aus der Arena",{exact:true}).selectOption("bodyweight-19");
    await editor.getByRole("button",{name:"Ergänzen",exact:true}).click();
    await editor.getByRole("button",{name:"Kopie speichern",exact:true}).click();
    await saved.getByText("Frühes Training",{exact:true}).waitFor();
    assert.equal(await picker.getByText("10 passende Vorlagen").isVisible(),true);
    await page.reload();
    await open();
    await saved.getByRole("button",{name:"Frühes Training bearbeiten"}).click();
    assert.equal(await editor.getByRole("list",{name:"Übungen der Kopie"}).getByRole("listitem").count(),3);
    const first=editor.getByRole("list",{name:"Übungen der Kopie"}).getByRole("listitem").first();
    assert.equal(await first.getByLabel("Sätze: Wandliegestütze",{exact:true}).inputValue(),"4");
    assert.equal(await first.getByLabel("Wiederholungen: Wandliegestütze",{exact:true}).inputValue(),"6–8");
    await editor.getByLabel("Name der Kopie",{exact:true}).fill("Frühes Training 2");
    await editor.getByRole("button",{name:"Kopie speichern",exact:true}).click();
    await saved.getByText("Frühes Training 2",{exact:true}).waitFor();
    const add=saved.getByRole("button",{name:"Frühes Training 2 zum Workout hinzufügen",exact:true});
    if(locked){
      assert.equal(await add.isDisabled(),true);
    }else{
      await add.click();
      await page.getByRole("heading",{name:"Mein Workout (3 Übungen)",exact:true}).waitFor();
      assert.equal(await page.getByRole("heading",{name:"Aktives Workout",exact:true}).count(),0);
      await page.getByRole("button",{name:"Workout starten",exact:true}).click();
      await page.getByText("Empfehlung: 4 Sätze · 6–8",{exact:true}).waitFor();
      const workout=page.locator("section").filter({has:page.getByRole("heading",{name:"Aktives Workout",exact:true})});
      await workout.getByRole("button",{name:"Schritt für Schritt",exact:true}).click();
      await workout.getByRole("heading",{name:"Übung 1 von 3",exact:true}).waitFor();
      assert.equal(await workout.getByRole("button",{name:"Vorherige Übung",exact:true}).isDisabled(),true);
      assert.equal(await workout.getByRole("button",{name:/^Satz starten:/}).count(),1);
      await workout.getByRole("button",{name:"Satz starten: Wandliegestütze",exact:true}).click();
      await workout.getByRole("button",{name:"Satz beenden: Wandliegestütze",exact:true}).click();
      await workout.getByRole("button",{name:"Nächste Übung",exact:true}).click();
      await workout.getByRole("heading",{name:"Übung 2 von 3",exact:true}).waitFor();
      assert.equal(await workout.getByRole("button",{name:"Satz starten: Wandliegestütze",exact:true}).count(),0);
      assert.equal(await workout.getByRole("button",{name:"Workout abschließen",exact:true}).isEnabled(),true);
      await workout.getByRole("button",{name:"Nächste Übung",exact:true}).click();
      await workout.getByRole("heading",{name:"Übung 3 von 3",exact:true}).waitFor();
      assert.equal(await workout.getByRole("button",{name:"Nächste Übung",exact:true}).isDisabled(),true);
      await workout.getByRole("button",{name:"Vorherige Übung",exact:true}).click();
      await workout.getByRole("button",{name:"Vorherige Übung",exact:true}).click();
      assert.equal(await workout.getByText("1 Satz",{exact:true}).isVisible(),true);
      if(label==="mobile") {
        const labels = { en:"Exercise 1 of 3", tr:"3 egzersizden 1. egzersiz", ar:"التمرين ١ من ٣",
          fr:"Exercice 1 sur 3", es:"Ejercicio 1 de 3", it:"Esercizio 1 di 3", pl:"Ćwiczenie 1 z 3",
          uk:"Вправа 1 з 3", ru:"Упражнение 1 из 3", de:"Übung 1 von 3" };
        for(const [locale, heading] of Object.entries(labels)){
          await page.evaluate(locale=>{
            localStorage.setItem("bodyquest.locale",locale);
            dispatchEvent(new Event("bodyquest:locale"));
          },locale);
          const title=workout.getByRole("heading",{name:heading,exact:true});
          await title.waitFor();
          assert.equal(await title.getAttribute("lang"),locale);
          assert.equal(await title.getAttribute("dir"),locale==="ar"?"rtl":"ltr");
          if(locale==="ar"){
            const nav=workout.getByRole("navigation",{name:"تغيير التمرين",exact:true});
            assert.equal(await nav.getAttribute("dir"),"rtl");
            await nav.getByRole("button",{name:"التمرين التالي",exact:true}).click();
            await workout.getByRole("heading",{name:"التمرين ٢ من ٣",exact:true}).waitFor();
            await nav.getByRole("button",{name:"التمرين السابق",exact:true}).click();
            await title.waitFor();
          }
          assert.equal(await workout.getByText("1 Satz",{exact:true}).isVisible(),true);
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
        }
      }
      if(label==="mobile") {
        const rest=workout.getByRole("region",{name:"Pausentimer",exact:true});
        await rest.getByRole("button",{name:"30 s",exact:true}).click();
        const tick=Date.now();
        await page.clock.install({time:tick});
        await page.clock.pauseAt(tick+1000);
        await rest.getByRole("button",{name:"Starten",exact:true}).click();
        await page.clock.runFor(2000);
        const activeLabels = {
          en:["Rest timer","Pause"], tr:["Dinlenme zamanlayıcısı","Duraklat"], ar:["مؤقّت الراحة","إيقاف مؤقت"],
          fr:["Minuteur de repos","Mettre en pause"], es:["Temporizador de descanso","Pausar"], it:["Timer di recupero","Metti in pausa"],
          pl:["Minutnik przerwy","Wstrzymaj"], uk:["Таймер відпочинку","Призупинити"], ru:["Таймер отдыха","Приостановить"],
          de:["Pausentimer","Anhalten"]
        };
        for(const [language,[title,pause]] of Object.entries(activeLabels)){
          await page.evaluate(language=>{
            localStorage.setItem("bodyquest.locale",language);
            dispatchEvent(new Event("bodyquest:locale"));
          },language);
          const timer=workout.getByRole("region",{name:title,exact:true});
          await timer.getByRole("button",{name:pause,exact:true}).waitFor();
          assert.equal(await timer.getAttribute("lang"),language);
          assert.equal(await timer.getAttribute("dir"),language==="ar"?"rtl":"ltr");
          await timer.getByText(language==="ar"?"٠:٢٨":"0:28",{exact:true}).waitFor();
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
        }
        await page.clock.runFor(1000);
        await rest.getByText("0:27",{exact:true}).waitFor();
        await rest.getByRole("button",{name:"Anhalten",exact:true}).click();
        await page.clock.fastForward(5000);
        await rest.getByText("0:27",{exact:true}).waitFor();
        await rest.getByRole("button",{name:"Fortsetzen",exact:true}).click();
        await page.clock.fastForward(27000);
        await rest.getByRole("button",{name:"Neu starten",exact:true}).waitFor();
        await rest.getByRole("button",{name:"Zurücksetzen",exact:true}).click();
        await rest.getByText("0:30",{exact:true}).waitFor();
        await page.clock.resume();
      }
      await workout.getByRole("button",{name:"Übersicht",exact:true}).click();
      assert.equal(await workout.getByRole("button",{name:/^Satz starten:/}).count(),3);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);

      await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem("bodyquest:arena-draft:v1:11111111-0000-0000-0000-000000000001")||"{}").targets?.["bodyweight-01"]?.sets===4);
      await page.reload();
      if(label==="mobile") {
        const resumeLabels = { en:"Resume workout", tr:"Antrenmana devam et", ar:"استئناف التدريب",
          fr:"Reprendre la séance", es:"Reanudar entrenamiento", it:"Riprendi l’allenamento", pl:"Wznów trening",
          uk:"Продовжити тренування", ru:"Продолжить тренировку", de:"Workout fortsetzen" };
        const before=await page.evaluate(()=>sessionStorage.getItem("bodyquest:arena-draft:v1:11111111-0000-0000-0000-000000000001"));
        for(const [language, name] of Object.entries(resumeLabels)){
          await page.evaluate(language=>{
            localStorage.setItem("bodyquest.locale",language);
            dispatchEvent(new Event("bodyquest:locale"));
          },language);
          const resume=page.getByRole("button",{name,exact:true});
          await resume.waitFor();
          assert.equal(await resume.getAttribute("lang"),language);
          assert.equal(await resume.getAttribute("dir"),language==="ar"?"rtl":"ltr");
          if(language==="ar"){
            await page.getByRole("button",{name:"التخلص من المسودة",exact:true}).click();
            const confirm=page.getByRole("group",{name:"تأكيد التخلص من المسودة",exact:true});
            assert.equal(await confirm.getAttribute("dir"),"rtl");
            await confirm.getByRole("button",{name:"الاحتفاظ بالمسودة",exact:true}).click();
            await resume.waitFor();
            assert.equal(await confirm.count(),0);
          }
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
        }
        assert.equal(await page.evaluate(()=>sessionStorage.getItem("bodyquest:arena-draft:v1:11111111-0000-0000-0000-000000000001")),before);
      }
      await page.getByRole("button",{name:"Workout fortsetzen",exact:true}).click();
      await page.getByText("Empfehlung: 4 Sätze · 6–8",{exact:true}).waitFor();
      assert.equal(await page.getByText("1 Satz",{exact:true}).isVisible(),true);
      await page.getByRole("button",{name:"Zur Übungsauswahl",exact:true}).click();
    }
    async function account(next){
      owner=next;
      await page.evaluate(({tokenKey,session,next})=>localStorage.setItem(tokenKey,JSON.stringify({...session,user:{...session.user,id:next}})),{tokenKey,session,next});
      await page.reload();
      await open();
    }
    await account(alt);
    await personal.getByText("Du hast noch keine eigene Kopie gespeichert.",{exact:true}).waitFor();
    await account(uid);
    await saved.getByText("Frühes Training 2",{exact:true}).waitFor();
    await saved.getByRole("button",{name:"Frühes Training 2 löschen",exact:true}).click();
    await saved.getByRole("button",{name:"Löschen bestätigen",exact:true}).click();
    await personal.getByText("Du hast noch keine eigene Kopie gespeichert.",{exact:true}).waitFor();
    assert.deepEqual(writes,[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    console.log("Workout copy passed:",label,"create, edit, time/reps targets, load, account isolation, delete; zero API writes.");
  }finally{await context.close();}
}
try{
  await run("desktop",{viewport:{width:1280,height:840}});
  await run("mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}});
  await run("locked access",{viewport:{width:1280,height:840}},true);
}finally{await browser.close();}
