import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const day="2026-12-06";
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{}],[ "mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const external=[];
    await context.addInitScript(({s,uid,day})=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      if(localStorage.getItem("bq-micro-fixtures-ready"))return;
      localStorage.setItem("bq-micro-fixtures-ready","1");
      const meal={id:"owned-old",ownerId:uid,type:"Mittagessen",name:"Alter Eintrag",amount:"150 g",kcal:100,protein:7,carbs:17,fat:7};
      localStorage.setItem("bodyquest-health:"+day,JSON.stringify({meals:[meal,{...meal,id:"other",ownerId:"another",foodMicroParts:[{magnesium:876}]},{...meal,id:"old-unsigned",ownerId:undefined,foodMicroParts:[{magnesium:999}]}]}));
      localStorage.setItem("bodyquest-food-supplements:v1:"+uid+":"+day,JSON.stringify([{id:"s",name:"Fixture Tablette",mode:"portions",portionUnit:"tablet",amount:1,kcal:0,protein:0,carbs:0,fat:0,macroUnknown:true,micros:{magnesium:60,d:10}}]));
      localStorage.setItem("bodyquest-drinks:v1:"+uid+":"+day,JSON.stringify([{id:"w",name:"Wasser",ml:250,nutrition:null}]));
      localStorage.setItem("bodyquest-micro-goals:v1:another",JSON.stringify({magnesium:777}));
    },{s:session,uid,day});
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
    page.setDefaultTimeout(9000);
    await page.clock.setFixedTime(new Date(day+"T09:00:00+01:00"));
    async function selectTofu(grams){
      await page.goto(origin+"/health#health-lexicon");
      await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Seidentofu");
      await page.getByRole("link",{name:"Seidentofu",exact:true}).click();
      await page.getByLabel("Menge (g)",{exact:true}).fill(grams);
      await page.getByRole("button",{name:"Nährwerte übernehmen",exact:true}).click();
    }
    await page.goto(origin+"/health#health-food");
    const compact=page.locator("[data-bodyquest-food-overview-compact]");
    await compact.getByText("Mikronährstoffe: Tagesbilanz",{exact:true}).waitFor();
    assert.equal(await compact.getByText(/Mikronährstoffe aus Supplements/).count(),0);
    assert.equal(await compact.getByText(/Einzelne Lebensmittel auswählen/).count(),0);
    assert.equal(await compact.getByText("Katalog und Barcode",{exact:true}).isVisible(),false);
    assert.equal(await compact.getByText(/Supplement eintragen/).first().isVisible(),true);
    await page.goto(origin+"/health#health-supplements");
    await page.getByText(/Mikronährstoffe aus Supplements/).waitFor();
    await selectTofu("150");
    await page.getByText("Bekannte Mikronährstoffe aus der gewählten Portion werden mitgespeichert.",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Mahlzeit speichern",exact:true}).click();
    const card=page.locator("[data-bodyquest-daily-micro-balance]:visible");
    await card.locator(":scope > summary").click();
    const magnesium=card.locator("[data-bodyquest-micro-balance-row=magnesium]");
    const number=(field)=>magnesium.locator("[data-field="+field+"]").textContent();
    await magnesium.getByText(/2 von 4 erfassten Positionen mit Wert/).waitFor();
    assert.deepEqual(await Promise.all(["intake","goal","delta"].map(number)),["156 mg","375 mg","219 mg darunter"]);
    const d=card.locator("[data-bodyquest-micro-balance-row=d]");
    assert.equal(await d.locator("[data-field=delta]").textContent(),"5 µg darüber");
    await card.getByRole("button",{name:"Alle Referenzwerte anzeigen",exact:true}).click();
    const iodine=card.locator("[data-bodyquest-micro-balance-row=iodine]");
    assert.equal(await iodine.locator("[data-field=delta]").textContent(),"–");
    assert.equal(await iodine.locator("[data-field=intake]").textContent(),"–");
    await card.getByText("Eigenen Zielwert hinterlegen",{exact:true}).click();
    await card.getByLabel("Eigenes Tagesziel (mg)",{exact:true}).fill("300");
    await card.getByRole("button",{name:"Zielwert speichern",exact:true}).click();
    await magnesium.getByText("Eigenes Ziel",{exact:true}).waitFor();
    assert.deepEqual(await Promise.all(["intake","goal","delta"].map(number)),["156 mg","300 mg","144 mg darunter"]);

    await selectTofu("200");
    await page.getByRole("textbox",{name:"Menge",exact:true}).fill("250 g");
    await page.getByText(/Der Eintrag wurde geändert/).waitFor();
    await page.getByRole("button",{name:"Mahlzeit speichern",exact:true}).click();
    await card.locator(":scope > summary").evaluate(s=>{if(!s.parentElement.open)s.click();});
    await magnesium.getByText(/2 von 5 erfassten Positionen mit Wert/).waitFor();
    assert.equal(await number("intake"),"156 mg");
    await page.reload();
    await card.locator(":scope > summary").click();
    await magnesium.getByText("Eigenes Ziel",{exact:true}).waitFor();
    assert.deepEqual(await Promise.all(["intake","goal","delta"].map(number)),["156 mg","300 mg","144 mg darunter"]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    const mealDetails=page.getByText("Mahlzeit hinzufügen oder bearbeiten",{exact:true});
    await mealDetails.evaluate(s=>{if(!s.parentElement.open)s.click();});
    await page.getByRole("textbox",{name:"Lebensmittel",exact:true}).fill("Fixture Müsliriegel");
    await page.getByRole("textbox",{name:"Menge",exact:true}).fill("40 g");
    for(const [label,value] of [["Kalorien (kcal)","120"],["Protein (g)","5"],["Kohlenhydrate (g)","15"],["Fett (g)","4"]]) await page.getByRole("spinbutton",{name:label,exact:true}).fill(value);
    async function addLabel(section,id,field,value){
      await section.locator(":scope > summary").evaluate(s=>{if(!s.parentElement.open)s.click();});
      await section.getByLabel(/Nährstoff vom Etikett/).selectOption(id);
      await section.getByRole("button",{name:"Wert ergänzen",exact:true}).click();
      await section.getByLabel(field,{exact:true}).fill(value);
    }
    const mealLabel=page.locator("[data-bodyquest-portion-micro-label]:visible");
    await addLabel(mealLabel,"b12","Vitamin B12 (µg)","<1");
    assert.ok(await page.getByRole("button",{name:"Mahlzeit speichern",exact:true}).isDisabled());
    await mealLabel.getByLabel("Angabe auf dem Etikett",{exact:true}).selectOption("per100");
    assert.equal(await mealLabel.getByLabel("Vitamin B12 (µg)",{exact:true}).count(),0);
    await addLabel(mealLabel,"b12","Vitamin B12 (µg)","3,125");
    await mealLabel.getByText("Vitamin B12: 1,25 µg",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Mahlzeit speichern",exact:true}).click();
    const b12=card.locator("[data-bodyquest-micro-balance-row=b12]");
    assert.equal(await b12.locator("[data-field=intake]").textContent(),"1,25 µg");
    await page.goto(origin+"/health#health-water");
    const diary=page.locator("[data-bodyquest-drink-diary]");
    await diary.getByText("Anderes Getränk eintragen",{exact:true}).click();
    await diary.getByLabel("Nährwerte",{exact:true}).selectOption("unknown");
    await diary.getByLabel("Getränkename",{exact:true}).fill("Mineralwasser Fixture");
    await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("250");
    const drinkLabel=diary.locator("[data-bodyquest-portion-micro-label]");
    await addLabel(drinkLabel,"magnesium","Magnesium (mg)","20");
    await diary.getByLabel("Getrunkene Menge (ml)",{exact:true}).fill("300");
    assert.equal(await drinkLabel.getByLabel("Magnesium (mg)",{exact:true}).count(),0);
    await drinkLabel.locator(":scope > summary").click();
    await drinkLabel.getByLabel("Angabe auf dem Etikett",{exact:true}).selectOption("per100");
    await addLabel(drinkLabel,"magnesium","Magnesium (mg)","8,5");
    await drinkLabel.getByText("Magnesium: 25,5 mg",{exact:true}).waitFor();
    await diary.getByRole("button",{name:"Getränk hinzufügen",exact:true}).click();
    await diary.getByRole("status").filter({hasText:"Getränk eingetragen"}).waitFor();
    await page.goto(origin+"/health#health-food");
    await card.locator(":scope > summary").click();
    await magnesium.getByText(/3 von 7 erfassten Positionen mit Wert/).waitFor();
    assert.deepEqual(await Promise.all(["intake","goal","delta"].map(number)),["181,5 mg","300 mg","118,5 mg darunter"]);
    assert.equal(await b12.locator("[data-field=intake]").textContent(),"1,25 µg");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    await selectTofu("150");
    await page.evaluate(()=>{
      const previous=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key.startsWith("bodyquest-health:"))throw new Error("Intentional fixture storage failure");
        return previous.call(this,key,value);
      };
    });
    await page.getByRole("button",{name:"Mahlzeit speichern",exact:true}).click();
    await page.getByText("Speichern fehlgeschlagen. Bitte Browser-Speicher prüfen.",{exact:true}).first().waitFor();
    await card.locator(":scope > summary").evaluate(s=>{if(!s.parentElement.open)s.click();});
    assert.equal(await number("intake"),"181,5 mg");
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Daily micros ${mode}: combined saved food and supplement, own target, gaps, no false zero, edits invalidated, manual label values including drinks, privacy.`);
  }
} finally { await browser.close(); }
