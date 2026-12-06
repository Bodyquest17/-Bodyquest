import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE"});
    const external=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:[]});
    });
    const page=await context.newPage();
    await page.goto(origin+"/health#health-food-search");
    const search=page.locator("#health-food-search");
    await page.getByText("Einzelne Lebensmittel auswählen",{exact:true}).click();
    await search.waitFor();
    await search.fill("Reis");
    const shell=page.locator("[data-bodyquest-health-topics]");
    const settings=await context.newPage();
    await settings.goto(origin+"/profil");
    const selector=settings.getByRole("combobox").filter({has:settings.locator('option[value="uk"]')});
    await selector.waitFor();
    const labels={
      en:["Health","Health topics","Health sections","Recipes"],
      tr:["Sağlık","Sağlık konuları","Alt bölümler","Tarifler"],
      ar:["الصحة","موضوعات الصحة","الأقسام الفرعية","الوصفات"],
      fr:["Santé","Thèmes de santé","Rubriques de santé","Recettes"],
      es:["Salud","Temas de salud","Secciones de salud","Recetas"],
      it:["Salute","Argomenti di salute","Sezioni di salute","Ricette"],
      pl:["Zdrowie","Tematy zdrowotne","Sekcje zdrowia","Przepisy"],
      uk:["Здоров’я","Теми здоров’я","Розділи здоров’я","Рецепти"],
      ru:["Здоровье","Темы о здоровье","Разделы о здоровье","Рецепты"],
      de:["Gesundheit","Gesundheitsthemen","Unterbereiche","Rezepte"],
    };
    for(const [code,[heading,groups,sub,recipes]] of Object.entries(labels)){
      await selector.selectOption(code);
      await page.getByRole("heading",{name:heading,exact:true}).waitFor();
      const direction=code==="ar"?"rtl":"ltr";
      assert.equal(await shell.getAttribute("aria-label"),groups);
      assert.equal(await shell.getAttribute("lang"),code);
      assert.equal(await shell.getAttribute("dir"),direction);
      assert.equal(await shell.getByRole("link").count(),4);
      assert.equal(await shell.locator('[aria-current="location"]').getAttribute("href"),"#health-food");
      const sections=page.getByRole("navigation",{name:sub,exact:true});
      assert.equal(await sections.getAttribute("dir"),direction);
      assert.equal(await sections.getByRole("link",{name:recipes,exact:true}).getAttribute("href"),"#health-meals");
      assert.equal(new URL(page.url()).hash,"#health-food-search");
      assert.equal(await search.inputValue(),"Reis");
      assert.equal(await page.evaluate(()=>[document.documentElement,document.querySelector("[data-bodyquest-member-scroll]")].every(e=>e.scrollWidth<=e.clientWidth)),true);
    }
    await page.getByRole("link",{name:"Rezepte",exact:true}).press("Enter");
    await page.waitForFunction(()=>document.activeElement?.id==="health-meals-title");
    await page.goBack();
    await search.waitFor();
    assert.equal(new URL(page.url()).hash,"#health-food-search");
    assert.equal(await search.inputValue(),"Reis");
    await page.goForward();
    await page.locator("#health-meals-title").waitFor();
    assert.equal(new URL(page.url()).hash,"#health-meals");
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Health navigation ${mode}: all 10 languages, RTL, preserved search, keyboard focus, history, and no external requests.`);
  }
} finally { await browser.close(); }
