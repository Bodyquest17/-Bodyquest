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
  for (const [mode,device] of [["desktop",{}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:680}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE"});
    const external=[];
    const productRequests=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if (url.origin==="https://search.openfoodfacts.org") {
        assert.equal(req.method(),"GET");
        assert.ok(!req.headers()["authorization"]&&!req.headers()["cookie"]&&!req.headers()["referer"]);
        const query=url.searchParams.get("q");
        assert.match(query,/AND countries:"en:germany".*NOT categories:"en:beverages"/);
        productRequests.push(query);
        const product={product_name:"Fixture Brot 500 g",code:"4008287943344",countries:["en:germany"],categories:["en:breads"],
          quantity:"500 g",nutrition_data_per:"100g",nutriments:{"energy-kcal_100g":200,proteins_100g:8,carbohydrates_100g:32,fat_100g:4}};
        return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},json:{page:1,page_count:1,hits:[
          product,{...product,code:"1234567890124",product_name:"Unvollständig",nutrition_data_per:"100ml"}
        ]}});
      }
      if(url.origin!==fixture){external.push(url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:[]});
    });
    const page=await context.newPage();
    page.setDefaultTimeout(7500);
    await page.goto(origin+"/health#health-coach");
    await page.getByRole("heading",{name:"Gesundheit",exact:true}).waitFor();
    const coach=page.getByRole("region",{name:"BodyQuest Health-Coach"});
    const form=coach.getByLabel("Deine Fitness- oder Ernährungsfrage",{exact:true});
    await form.fill("Schwarzkümmelöl");
    await coach.getByRole("button",{name:"Frage stellen",exact:true}).click();
    const answer=coach.getByRole("region",{name:"Antwort vom Health-Coach"});
    await answer.getByRole("heading",{name:"Schwarzkümmelöl (Nigella sativa)"}).waitFor();
    assert.equal(await answer.getByRole("link",{name:/LiverTox/}).getAttribute("href"),"https://www.ncbi.nlm.nih.gov/books/NBK591552/");
    await form.fill("Schwarzkümmelöl mit Medikamenten");
    await coach.getByRole("button",{name:"Frage stellen",exact:true}).click();
    await answer.getByText(/persönliche Abklärung/).waitFor();
    assert.equal(await answer.getByRole("heading").count(),0);
    await coach.getByText("Alle Fragen entdecken",{exact:false}).click();
    await coach.getByLabel("Fragen suchen",{exact:true}).fill("vitamin b12");
    await page.getByRole("button",{name:"Warum ist Vitamin B12 bei veganer Ernährung wichtig?"}).click();
    await answer.getByRole("heading",{name:"Vitamin B12 bei veganer Ernährung"}).waitFor();
    await page.getByRole("link",{name:"Lexikon",exact:true}).click();
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Zink");
    await page.getByText("Zink: Lebensmittel und Präparate",{exact:true}).waitFor();
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Sucuk");
    const sucuk = page.getByRole("region", {name: /Lebensmittel/}).getByRole("link", {name: "Sucuk, Egemen (Egetürk)", exact: true});
    await sucuk.click();
    assert.equal(new URL(page.url()).hash,"#health-food");
    await page.getByRole("link",{name:"Egetürk · Nährwertangaben"}).waitFor();
    await page.getByLabel("Menge (g)").fill("50");
    await page.getByText(/Protein 9 g · KH 1,9 g · Fett 17,4 g/).waitFor();
    await page.getByRole("button",{name:"Nährwerte übernehmen"}).click();
    assert.equal(await page.locator("#health-meal-name").inputValue(), "Sucuk, Egemen (Egetürk)");
    await page.goBack();
    await page.getByRole("heading",{name:"Health-Lexikon",exact:true}).waitFor();
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Hafermilch");
    const drink = page.getByRole("region", {name: /Lebensmittel/}).getByRole("link", {name: "Haferdrink ungesüßt", exact: true});
    await drink.click();
    assert.equal(new URL(page.url()).hash,"#health-food");
    await page.getByText("(C660000)",{exact:false}).waitFor();
    await page.getByLabel("Menge (g)").fill("200");
    await page.getByText(/58 kcal · Protein 1,5 g · KH 8 g · Fett 2 g/).waitFor();
    await page.goto(origin+"/health#health-lexicon");
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Seidentofu");
    await page.locator("label").filter({hasText:"Lebensmittel-Kategorie"}).locator("select").selectOption("legumes");
    await page.getByRole("link",{name:"Seidentofu",exact:true}).click();
    await page.getByText("Weitere Nährwerte pro 100 g",{exact:true}).click();
    const detail=page.locator("[data-bodyquest-food-pro-details]");
    await detail.getByText("Magnesium",{exact:true}).waitFor();
    assert.equal(await detail.getByText("Vitamin C",{exact:true}).count(),0);
    await page.goto(origin+"/health#health-lexicon");
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Doppelherz Clear Whey Pfirsich");
    const result=page.locator("[data-bodyquest-lex-supplement-results]");
    await result.getByRole("link",{name:/Pfirsich-Eistee/}).click();
    assert.equal(new URL(page.url()).hash,"#health-supplements");
    const supp=page.locator("[data-bodyquest-supplement-catalog]:visible");
    await supp.getByRole("link",{name:"Herstellerangaben",exact:true}).waitFor();
    assert.equal(await supp.getByRole("link",{name:"Herstellerangaben",exact:true}).getAttribute("href"),
      "https://www.doppelherz.de/produkte/doppelherz-clear-whey-iso-protein-pfirsich-eistee");
    await supp.getByLabel("Verwendete Gramm",{exact:true}).fill("30");
    await supp.getByText(/23,7 g/).waitFor();
    await page.goto(origin+"/health#health-lexicon");
    await page.getByPlaceholder("Kreatin, Wasser, Schlaf …").fill("Seidentofu");
    await page.getByRole("link",{name:"Seidentofu",exact:true}).click();
    await page.getByLabel("Lebensmittel suchen",{exact:true}).fill("Fixture Brot");
    const online=page.locator('[data-bodyquest-product-web-search="foods"]');
    await online.locator("summary").click();
    assert.equal(productRequests.length,0);
    await online.getByRole("button",{name:"Mit aktuellem Suchbegriff online suchen"}).click();
    const chooser=online.getByLabel("Online-Ergebnis auswählen",{exact:true});
    await chooser.selectOption("1234567890124");
    assert.equal(await online.getByRole("checkbox").count(),0);
    await chooser.selectOption("4008287943344");
    const confirm=online.getByRole("button",{name:"Geprüfte Angaben übernehmen"});
    assert.equal(await confirm.isDisabled(),true);
    await online.getByRole("checkbox").check();
    await confirm.click();
    await page.getByText(/Online-Etikett pro 100 g/).waitFor();
    await page.getByLabel("Menge (g)",{exact:true}).fill("125");
    await page.getByText(/250 kcal · Protein 10 g/).waitFor();
    assert.equal(productRequests.length,1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    assert.deepEqual(external,[]);
    await context.close();
    console.log(`Health lexicon fixture ${mode}: source links, safety routing, Coach question finder, Lexikon search, verified transfer, no implicit external requests.`);
  }
} finally { await browser.close(); }
