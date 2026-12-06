import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    await context.addInitScript(s=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      localStorage.setItem("bodyquest-nutrition-settings",JSON.stringify({creditSteps:true}));
      localStorage.setItem("bodyquest-macro-goals:v1:"+s.user.id,JSON.stringify({split:{protein:20,carbs:50,fat:30}}));
      localStorage.setItem("bodyquest-health:2026-12-06",JSON.stringify({steps:11000,meals:[{id:"sample",type:"Frühstück",name:"Test-Mahlzeit",amount:"100 g",kcal:509.5,protein:23.5,carbs:25.8,fat:34.5}]}));
    },session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(url.pathname.endsWith("/arena_has_access")) return route.fulfill({status:200,headers,json:false});
      if(url.pathname.endsWith("/arena_complete_session")){
        assert.equal(req.method(),"POST");
        return route.fulfill({status:200,headers,json:{xp_awarded:5}});
      }
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:[]});
    });

    const page=await context.newPage();
    await page.clock.setFixedTime(new Date("2026-12-06T09:00:00+01:00"));
    await page.goto(origin+"/health#health-calories");
    const panel=page.locator("[data-bodyquest-activity-targets]");
    await panel.getByText("Schritte über 6.000: ca. 200 kcal geschätzt · im Ziel enthalten.",{exact:true}).waitFor();
    await page.getByText("Tagesziel 2.200 − erfasst 509,5 kcal",{exact:true}).waitFor();
    const adjustment=panel.getByLabel("Anpassung in kcal (+/−)",{exact:true});
    await panel.getByRole("button",{name:"-100 kcal",exact:true}).click();
    assert.equal(await adjustment.inputValue(),"-100");
    await adjustment.fill("300");
    await panel.getByLabel("Prozent-Makros an das Tagesziel anpassen",{exact:true}).check();
    await panel.getByRole("button",{name:"Für diesen Tag speichern"}).click();
    await page.getByText("Tagesziel 2.300 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await panel.getByText("Schritte über 6.000: ca. 200 kcal geschätzt · nicht im Ziel enthalten.",{exact:true}).waitFor();
    await page.getByRole("link",{name:"Zu den Makrozielen",exact:true}).click();
    const protein=page.locator('[data-bodyquest-nutrient="protein"]');
    await protein.getByText("Ziel 115 g",{exact:true}).waitFor();
    await protein.getByText("23,5 g",{exact:true}).waitFor();
    await page.getByRole("link",{name:"Kalorienziel für diesen Tag anpassen",exact:true}).click();
    const dayMacros=page.locator("[data-bodyquest-daily-macro-target]");
    await dayMacros.getByText("Makros nur für diesen Tag",{exact:true}).click();
    await dayMacros.getByLabel("Eiweiß nur an diesem Tag (g)",{exact:true}).fill("140");
    await dayMacros.getByRole("button",{name:"Tages-Makroziele speichern",exact:true}).click();
    await page.getByText("Tagesziel 2.300 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await page.getByRole("link",{name:"Zu den Makrozielen",exact:true}).click();
    await protein.getByText("Ziel 140 g",{exact:true}).waitFor();
    await page.reload();
    await protein.getByText("Ziel 140 g",{exact:true}).waitFor();
    const day=page.locator("[data-bodyquest-health-diary]");
    await day.locator("summary").click();
    await day.getByRole("button",{name:"Vorheriger Tag",exact:true}).click();
    await protein.getByText("Ziel 100 g",{exact:true}).waitFor();
    await day.getByRole("button",{name:"Zu heute",exact:true}).click();
    await protein.getByText("Ziel 140 g",{exact:true}).waitFor();
    await page.getByRole("link",{name:"Kalorienziel für diesen Tag anpassen",exact:true}).click();
    await adjustment.fill("-200");
    await panel.getByRole("button",{name:"Für diesen Tag speichern"}).click();
    await page.getByText("Tagesziel 1.800 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await panel.getByRole("button",{name:"Anpassung entfernen"}).click();
    await page.getByText("Tagesziel 2.200 − erfasst 509,5 kcal",{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    await page.goto(origin+"/arena");
    await page.getByRole("button",{name:"+ Zum Workout",exact:true}).first().click();
    await page.getByRole("button",{name:"Workout starten",exact:true}).click();
    await page.getByRole("button",{name:/^Einen Satz hinzufügen:/}).first().click();
    const jump=page.getByRole("link",{name:"Kalorien und Makros für heute anpassen"});
    assert.equal(await jump.count(),0);
    await page.getByRole("button",{name:"Workout abschließen",exact:true}).click();
    await jump.waitFor();
    if(await page.getByRole("link",{name:"Workout-Kalorien schätzen",exact:true}).isVisible()!==true)throw new Error("Missing Arena handoff");

    assert.equal(await jump.getAttribute("href"),"/health#health-calories");
    assert.equal(await page.evaluate(()=>localStorage.getItem("bodyquest-activity-target:v1:11111111-0000-0000-0000-000000000001:2026-12-06")),null);
    await page.getByRole("link",{name:"Workout-Kalorien schätzen",exact:true}).click();
    const workout=page.locator("[data-bodyquest-workout-estimates]");
    await workout.getByLabel("Workout-Art",{exact:true}).selectOption("strength");
    await workout.getByLabel("Trainierte Minuten",{exact:true}).fill("30");
    const saveWorkout=workout.getByRole("button",{name:"Workout für diesen Tag eintragen",exact:true});
    assert.equal(await saveWorkout.isDisabled(),true);
    await workout.getByLabel("Workout-Schritte im Tageswert",{exact:true}).fill("2.000");
    await workout.getByText("Für dieses Workout: ca. 100 kcal zusätzlich.",{exact:true}).waitFor();
    await page.getByText("Tagesziel 2.200 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await saveWorkout.click();
    await page.getByText("Tagesziel 2.220 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await panel.getByText(/2.000 Workout-Schritte wurden vorher abgezogen/).waitFor();
    await workout.getByLabel("Prozent-Makros bei Workout-Anrechnung ans Tagesziel anpassen",{exact:true}).check();
    await page.getByRole("link",{name:"Zu den Makrozielen",exact:true}).click();
    await protein.getByText("Ziel 140 g",{exact:true}).waitFor();
    await page.locator('[data-bodyquest-nutrient="carbs"]').getByText("Ziel 277,5 g",{exact:true}).waitFor();
    await page.goto(origin+"/health#health-workout-calories");
    await workout.getByLabel("Workout-Art",{exact:true}).selectOption("bikeLight");
    await workout.getByLabel("Trainierte Minuten",{exact:true}).fill("15");
    await workout.getByLabel("Workout-Schritte unbekannt: Schrittbonus für heute aussetzen",{exact:true}).check();
    await saveWorkout.click();
    await page.getByText("Tagesziel 2.160 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await panel.getByText("Schrittbonus ausgesetzt, weil Workout-Schritte nicht getrennt vorliegen.",{exact:true}).waitFor();
    await workout.getByRole("button",{name:"Ergometer, etwa 50 Watt entfernen",exact:true}).click();
    await page.getByText("Tagesziel 2.220 − erfasst 509,5 kcal",{exact:true}).waitFor();
    await workout.getByRole("button",{name:"Krafttraining, mehrere Übungen (8–15 Wdh.) entfernen",exact:true}).click();
    await page.getByText("Tagesziel 2.200 − erfasst 509,5 kcal",{exact:true}).waitFor();
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Activity targets ${mode}: opted-in steps, manual replacement, signed changes, macro reflow, stable intake, reload and date isolation.`);
  }
} finally { await browser.close(); }
