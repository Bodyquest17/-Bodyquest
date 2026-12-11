import assert from "node:assert/strict";
import {filterArenaRoutines} from "../lib/arenaRoutines.mjs";
import {isArenaStarterPlan} from "../lib/arenaPlanSearch.mjs";
import {matchesArenaMuscle} from "../lib/arenaMuscles.mjs";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// All auth/access and history responses are local fixtures; no real user, XP or workout writes.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

async function run(label,device,locked=false,checkLocales=false){
  const context=await browser.newContext({...device,locale:"de-DE",reducedMotion:"reduce"});
  const writes=[];
  try {
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!p.endsWith("/arena_has_access")) writes.push(p);
      const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:locked?7:2};
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/arena_has_access")?!locked:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/arena");
    await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
    const picker=page.locator("#arena-workout-templates");
    await picker.locator(":scope > summary").click();
    const strengthCounts={Zuhause:filterArenaRoutines({place:"home"}).length,Gym:filterArenaRoutines({place:"gym"}).length,Calisthenics:filterArenaRoutines({place:"calisthenics"}).length};
    const nav=picker.getByRole("group",{name:"Planbereiche"});
    await picker.getByText(strengthCounts.Zuhause+" passende Vorlagen",{exact:true}).waitFor();
    assert.equal(await nav.getByRole("button").count(),6);
    for (const name of ["Gym","Mobilität","Cardio","Regeneration","Calisthenics","Zuhause"]) {
      const area=nav.getByRole("button",{name,exact:true});
      await area.click();
      assert.equal(await area.getAttribute("aria-pressed"),"true");
      assert.equal(await picker.getByLabel("Vorlage wählen",{exact:true}).locator("option").count(),strengthCounts[name]??10);
    }
    await page.getByRole("group",{name:"Arena-Kategorien"}).getByRole("button",{name:"Calisthenics",exact:true}).click();
    await page.locator("[data-bodyquest-calisthenics]").waitFor();
    await nav.getByRole("button",{name:"Calisthenics",exact:true}).waitFor();
    assert.equal(await nav.getByRole("button",{name:"Calisthenics",exact:true}).getAttribute("aria-pressed"),"true");
    const levels=picker.getByRole("combobox",{name:"Schwierigkeit",exact:true});
    const muscles=picker.getByRole("combobox",{name:"Muskelgruppe im Plan",exact:true});
    const visibleOptions=()=>picker.getByLabel("Vorlage wählen",{exact:true}).locator("option").evaluateAll(options=>options.map(option=>option.value));
    assert.deepEqual(await levels.locator("option").allTextContents(),["Alle Schwierigkeitsstufen","Anfänger","Mittel","Fortgeschritten","Schwer","Sehr schwer"]);
    for(const level of ["1","2","3","4","5"]){
      await levels.selectOption(level);
      const matching=filterArenaRoutines({place:"calisthenics"}).filter(r=>String(r.difficulty)===level);
      assert.ok(matching.length);
      assert.deepEqual(await visibleOptions(),matching.map(r=>r.id));
    }
    await levels.selectOption("all");
    await muscles.selectOption("chest");
    assert.deepEqual(await visibleOptions(),filterArenaRoutines({place:"calisthenics"}).filter(r=>r.slugs.some(slug=>matchesArenaMuscle(slug,"chest"))).map(r=>r.id));
    await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen",exact:true}).click();
    assert.equal(await muscles.inputValue(),"all");
    assert.equal(await levels.inputValue(),"all");
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    await picker.getByLabel("Trainingsziel",{exact:true}).selectOption("core");
    await picker.locator("summary",{hasText:"Geräte filtern"}).click();
    await picker.getByLabel("Verwendetes Gerät",{exact:true}).selectOption({label:"Medizinball"});
    await muscles.selectOption("torso");
    assert.deepEqual(await visibleOptions(),["gym-core-medball-start","gym-core-medball-stability"]);
    await levels.selectOption("3");
    assert.deepEqual(await visibleOptions(),["gym-core-medball-stability"]);
    await picker.locator("summary",{hasText:"Geräte filtern"}).click();
    assert.equal(await picker.getByRole("list",{name:"Übungen dieser Vorlage"}).locator("li").count(),3);
    await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen",exact:true}).click();
    for (const [area,goal,level,muscle,id] of [
      ["Gym","lower","3","legs","gym-legs-hinge-control"],
      ["Gym","lower","5","legs","gym-legs-barbell-machines-advanced"],
      ["Zuhause","upper","4","shoulders","home-upper-pike-balance"],
      ["Zuhause","upper","5","shoulders","home-upper-pike-close-advanced"],
      ["Calisthenics","upper","1","chest","calisthenics-upper-wall-beginner"],
      ["Calisthenics","lower","1","legs","calisthenics-lower-foundation-beginner"],
    ]) {
      await nav.getByRole("button",{name:area,exact:true}).click();
      await picker.getByLabel("Trainingsziel",{exact:true}).selectOption(goal);
      await levels.selectOption(level);
      await muscles.selectOption(muscle);
      assert.deepEqual(await visibleOptions(),[id]);
      assert.ok(await picker.getByRole("list",{name:"Übungen dieser Vorlage"}).locator("li").count()>=2);
      await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen",exact:true}).click();
    }
    await page.getByRole("group",{name:"Arena-Kategorien"}).getByRole("button",{name:"Bodyweight",exact:true}).click();
    const starter=picker.getByRole("checkbox",{name:"Nur Einstieg und sanfte Pläne",exact:true});
    await starter.check();
    await picker.getByText(filterArenaRoutines({place:"home"}).filter(isArenaStarterPlan).length+" passende Vorlagen",{exact:true}).waitFor();
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    assert.equal(await starter.isChecked(),true);
    assert.deepEqual(await picker.getByLabel("Vorlage wählen",{exact:true}).locator("option").evaluateAll(options=>options.map(option=>option.value)),filterArenaRoutines({place:"gym"}).filter(isArenaStarterPlan).map(r=>r.id));
    await nav.getByRole("button",{name:"Mobilität",exact:true}).click();
    const beginnerMobility=picker.locator('[data-arena-guide-plans="mobility"]');
    assert.equal(await beginnerMobility.getByRole("combobox").locator("option").count(),9);
    assert.equal(await beginnerMobility.getByRole("combobox").locator('option[value="mobility-hip-rotation"]').count(),0);
    await nav.getByRole("button",{name:"Regeneration",exact:true}).click();
    assert.equal(await picker.locator('[data-arena-guide-plans="regeneration"]').getByRole("combobox").locator("option").count(),9);
    await nav.getByRole("button",{name:"Cardio",exact:true}).click();
    assert.equal(await picker.locator('[data-arena-guide-plans="cardio"]').getByRole("combobox").locator("option").count(),8);
    await picker.getByRole("combobox",{name:"Ungefähre Dauer",exact:true}).selectOption("10");
    assert.equal(await picker.locator('[data-arena-guide-plans="cardio"]').getByRole("combobox").locator("option").count(),4);
    await starter.uncheck();
    await picker.getByRole("combobox",{name:"Ungefähre Dauer",exact:true}).selectOption("all");
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();
    const planSearch=picker.getByRole("searchbox",{name:"Trainingspläne suchen",exact:true});
    const time=picker.getByRole("combobox",{name:"Ungefähre Dauer",exact:true});
    await time.selectOption("10");
    await picker.getByText(filterArenaRoutines({place:"home"}).filter(r=>r.minutes[1]<=10).length+" passende Vorlagen",{exact:true}).waitFor();
    await nav.getByRole("button",{name:"Cardio",exact:true}).click();
    assert.equal(await time.inputValue(),"10");
    const cardio=picker.locator('[data-arena-guide-plans="cardio"]');
    assert.equal(await cardio.getByRole("combobox").locator("option").count(),5);
    assert.equal(await cardio.getByRole("combobox").locator('option[value="cardio-walking"]').count(),0);
    await planSearch.fill("Gehen");
    assert.equal(await time.inputValue(),"10");
    await time.selectOption("all");
    await picker.getByRole("button",{name:"Suche löschen",exact:true}).click();
    assert.equal(await cardio.getByRole("combobox").locator("option").count(),10);
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();

    await planSearch.fill("kurzhantel drucktag");
    assert.equal(await picker.getByText("0 passende Vorlagen").isVisible(),true);
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    assert.equal(await picker.getByLabel("Vorlage wählen",{exact:true}).inputValue(),"gym-push-free");
    await picker.getByRole("button",{name:"Suche löschen",exact:true}).click();
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();
    await picker.getByLabel("Trainingsziel",{exact:true}).selectOption("cardio");
    await picker.locator("summary",{hasText:"Geräte filtern"}).click();
    await picker.getByLabel("Ungefähre Dauer",{exact:true}).selectOption("15");
    await picker.getByLabel("Verwendetes Gerät",{exact:true}).selectOption("none");
    assert.equal(await picker.getByLabel("Vorlage wählen",{exact:true}).inputValue(),"home-low-impact");
    const add=picker.getByRole("button",{name:"Vorlage zum Workout hinzufügen"});
    if(locked){
      assert.equal(await add.isDisabled(),true);
    }else{
      const card=page.locator("section").filter({has:page.getByRole("heading",{name:/^Mein Workout/})});
      const starting=page.locator("article").filter({has:page.getByRole("heading",{name:"Wandliegestütze",exact:true})});
      await starting.getByRole("button",{name:"+ Zum Workout",exact:true}).click();
      await card.getByRole("button",{name:"Wandliegestütze ×",exact:true}).waitFor();
      await add.click();
      await page.getByRole("heading",{name:"Mein Workout (3 Übungen)",exact:true}).waitFor();
      await card.getByRole("button",{name:"Wandliegestütze ×",exact:true}).waitFor();
      await card.getByRole("button",{name:"Marching in Place ×",exact:true}).waitFor();
      await card.getByRole("button",{name:"Skater Steps ×",exact:true}).waitFor();
      assert.equal(await add.isDisabled(),true);
      assert.equal(await page.getByRole("heading",{name:"Aktives Workout",exact:true}).count(),0);
    }
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    await picker.getByLabel("Trainingsziel",{exact:true}).selectOption("upper");
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();
    assert.equal(await picker.getByLabel("Trainingsziel",{exact:true}).inputValue(),"cardio");
    await picker.locator("summary",{hasText:"Geräte filtern"}).click();
    await picker.getByLabel("Verwendetes Gerät",{exact:true}).selectOption("cable");
    await starter.check();
    await planSearch.fill("Skater");
    assert.equal(await picker.getByText("0 passende Vorlagen").isVisible(),true);
    await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen"}).click();
    assert.equal(await picker.getByText(strengthCounts.Zuhause+" passende Vorlagen",{exact:true}).isVisible(),true);
    assert.equal(await starter.isChecked(),false);
    assert.equal(await time.inputValue(),"all");
    assert.equal(await planSearch.inputValue(),"");
    assert.equal(await picker.getByLabel("Trainingsziel",{exact:true}).inputValue(),"all");
    assert.equal(await picker.getByLabel("Verwendetes Gerät",{exact:true}).inputValue(),"all");
    assert.equal(await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen"}).count(),0);
    await nav.getByRole("button",{name:"Gym",exact:true}).click();
    assert.equal(await picker.getByLabel("Trainingsziel",{exact:true}).inputValue(),"all");
    await page.getByRole("group",{name:"Arena-Kategorien"}).getByRole("button",{name:"Regeneration",exact:true}).click();
    assert.equal(await nav.getByRole("button",{name:"Regeneration",exact:true}).getAttribute("aria-pressed"),"true");
    const guide=picker.locator('[data-arena-guide-plans="regeneration"]');
    await planSearch.fill("abendroutine");
    assert.equal(await guide.getByLabel("Vorlage wählen",{exact:true}).locator("option").count(),1);
    await guide.getByLabel("Vorlage wählen",{exact:true}).selectOption("recovery-evening");
    assert.equal(await guide.getByRole("list",{name:"Übungen dieser Vorlage"}).locator("li").count(),3);
    await guide.getByRole("button",{name:"Plan starten",exact:true}).click();
    await guide.getByText(/Schritt 1 von 3/).waitFor();
    await page.waitForFunction(()=>document.activeElement?.tagName==="H3");
    await time.selectOption("10");
    await planSearch.fill("keine passende vorlage 12345");
    await guide.getByText(/Schritt 1 von 3/).waitFor();
    await picker.getByRole("button",{name:"Alle Planfilter zurücksetzen",exact:true}).click();
    await guide.getByText(/Schritt 1 von 3/).waitFor();
    const stepTimer=guide.getByRole("region",{name:"Übungs-Timer",exact:true});
    const countdown=stepTimer.getByRole("timer",{name:"Verbleibende Zeit"});
    const t=Date.now();
    await page.clock.install({time:t});
    await page.clock.pauseAt(t+1000);
    assert.equal((await countdown.textContent()).trim(),"1:00");
    await stepTimer.getByText("Bereit.",{exact:true}).waitFor();
    await stepTimer.getByRole("button",{name:"Timer starten",exact:true}).click();
    await page.clock.runFor(2500);
    await stepTimer.getByText("0:58",{exact:true}).waitFor();
    await stepTimer.getByRole("button",{name:"Pausieren",exact:true}).click();
    await stepTimer.getByText("Pausiert.",{exact:true}).waitFor();
    await page.clock.fastForward(12000);
    assert.equal((await countdown.textContent()).trim(),"0:58");
    await stepTimer.getByRole("button",{name:"Fortsetzen",exact:true}).click();
    await page.clock.fastForward(60000);
    await stepTimer.getByText("0:00",{exact:true}).waitFor();
    await stepTimer.getByText(/Zeit abgelaufen/).waitFor();
    await guide.getByText(/Schritt 1 von 3/).waitFor();
    await stepTimer.getByRole("button",{name:"Neu starten",exact:true}).click();
    await stepTimer.getByText("Timer läuft.",{exact:true}).waitFor();
    await page.clock.resume();
    await guide.getByRole("button",{name:"Nächste Übung",exact:true}).click();
    await guide.getByText(/Schritt 2 von 3/).waitFor();
    await stepTimer.getByText("Bereit.",{exact:true}).waitFor();
    assert.equal((await countdown.textContent()).trim(),"1:00");
    const stepTwo=await guide.getByRole("heading",{level:3}).textContent();
    await stepTimer.getByRole("button",{name:"Timer starten",exact:true}).click();
    await stepTimer.getByText("Timer läuft.",{exact:true}).waitFor();
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();
    await guide.waitFor({state:"detached"});
    await nav.getByRole("button",{name:"Cardio",exact:true}).click();
    const cardGuide=picker.locator('[data-arena-guide-plans="cardio"]');
    await cardGuide.getByRole("combobox").waitFor();
    await nav.getByRole("button",{name:"Regeneration",exact:true}).click();
    await guide.getByText(/Schritt 2 von 3/).waitFor();
    assert.equal(await guide.getByRole("heading",{level:3}).textContent(),stepTwo);
    await stepTimer.getByText("Bereit.",{exact:true}).waitFor();
    assert.equal((await countdown.textContent()).trim(),"1:00");
    await guide.getByRole("button",{name:"Vorherige Übung",exact:true}).click();
    await guide.getByText(/Schritt 1 von 3/).waitFor();
    for(let i=0;i<2;i++) await guide.getByRole("button",{name:"Nächste Übung",exact:true}).click();
    await guide.getByRole("button",{name:"Plan beenden",exact:true}).click();
    await guide.getByRole("heading",{name:"Plan beendet",exact:true}).waitFor();
    await guide.getByRole("button",{name:"Zur Planauswahl",exact:true}).click();
    await nav.getByRole("button",{name:"Zuhause",exact:true}).click();
    await nav.getByRole("button",{name:"Regeneration",exact:true}).click();
    assert.equal(await guide.getByRole("combobox").inputValue(),"recovery-evening");
    assert.equal(await guide.getByRole("timer").count(),0);
    await time.selectOption("all");
    for(const [name,category,timeLabel] of [["Mobilität","mobility","0:50"],["Cardio","cardio","2:00"]]){
      await nav.getByRole("button",{name,exact:true}).click();
      const otherGuide=picker.locator('[data-arena-guide-plans="'+category+'"]');
      await otherGuide.getByRole("button",{name:"Plan starten",exact:true}).click();
      const timer=otherGuide.getByRole("region",{name:"Übungs-Timer",exact:true});
      await timer.getByText("Bereit.",{exact:true}).waitFor();
      assert.equal((await timer.getByRole("timer").textContent()).trim(),timeLabel);
      await timer.getByRole("button",{name:"Timer starten",exact:true}).click();
      await timer.getByText("Timer läuft.",{exact:true}).waitFor();
      await otherGuide.getByRole("button",{name:"Zur Planauswahl",exact:true}).click();
      assert.equal(await timer.count(),0);
    }
    await page.getByRole("group",{name:"Arena-Kategorien"}).getByRole("button",{name:"Bodyweight",exact:true}).click();
    if (!locked) await page.getByRole("heading",{name:"Mein Workout (3 Übungen)",exact:true}).waitFor();
    if(checkLocales){
      const samples={
        en:["Workout templates","Recovery","Start plan","Step"],
        tr:["Antrenman şablonları","Toparlanma","Planı başlat","adım"],
        ar:["قوالب التمارين","التعافي","ابدأ الخطة","الخطوة"],
        fr:["Modèles d’entraînement","Récupération","Démarrer le programme","Étape"],
        es:["Plantillas de entrenamiento","Recuperación","Iniciar el plan","Paso"],
        it:["Modelli di allenamento","Recupero","Avvia il programma","Passaggio"],
        pl:["Szablony treningowe","Regeneracja","Rozpocznij plan","Krok"],
        uk:["Шаблони тренувань","Відновлення","Розпочати план","Крок"],
        ru:["Шаблоны тренировок","Восстановление","Начать план","Шаг"],
        de:["Workout-Vorlagen","Regeneration","Plan starten","Schritt"],
      };
      const startTimers={en:"Start timer",tr:"Zamanlayıcıyı başlat",ar:"ابدأ المؤقّت",fr:"Démarrer le minuteur",
        es:"Iniciar temporizador",it:"Avvia il timer",pl:"Uruchom minutnik",uk:"Запустити таймер",ru:"Запустить таймер",de:"Timer starten"};
      for(const [language,[summary,recovery,start,label]] of Object.entries(samples)){
        await page.evaluate(language=>{
          localStorage.setItem("bodyquest.locale",language);
          window.dispatchEvent(new Event("bodyquest:locale"));
        },language);
        await picker.locator(":scope > summary").filter({hasText:summary}).waitFor();
        assert.equal(await picker.getAttribute("lang"),language);
        assert.equal(await picker.getAttribute("dir"),language==="ar"?"rtl":"ltr");
        await picker.getByRole("button",{name:recovery,exact:true}).click();
        const guide=picker.locator('[data-arena-guide-plans="regeneration"]');
        if(await guide.getByRole("combobox").count()){
          assert.equal(await guide.getByRole("combobox").locator("option").count(),10);
          await guide.getByRole("button",{name:start,exact:true}).click();
        }
        await guide.getByText(new RegExp(label)).first().waitFor();
        const timer=guide.locator("[data-bodyquest-guide-step-timer]");
        await timer.getByRole("button",{name:startTimers[language],exact:true}).waitFor();
        if(language==="ar")assert.match((await timer.getByRole("timer").textContent()).trim(),/^[٠-٩]+:[٠-٩]{2}$/);
        if(language==="ar"){
          await guide.getByText(/الخطوة ١ من ٣/).waitFor();
          assert.match(await picker.locator('[data-bodyquest-plan-duration] option[value="10"]').textContent(),/١٠/);
          assert.equal(await picker.getByRole("checkbox",{name:"خطط المبتدئين والخطط الخفيفة فقط",exact:true}).count(),1);
        }
        assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);

      }
      console.log("Workout picker: 10 live locale switches, RTL, Arabic step digits, no overflow.");
    }
    assert.deepEqual(writes,[]);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    console.log("Workout template picker passed:",label);
  } finally { await context.close(); }
}

try{
  await run("desktop",{viewport:{width:1280,height:840}});
  await run("mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}},false,true);
  await run("locked access",{viewport:{width:1280,height:840}},true);
}finally{await browser.close();}
