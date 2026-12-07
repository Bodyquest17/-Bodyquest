import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
const code="5449000000996";
const baseProduct={code,product_name_de:"Test Cola",categories_tags:["en:beverages"],countries_tags:["en:germany"],quantity:"330 ml",
  nutriments:{"energy-kcal_100g":42,fat_100g:0,carbohydrates_100g:10.6,proteins_100g:0}};
try{
  for(const [mode,device] of [["desktop",{}],["mobile",{...devices["iPhone 13"],defaultBrowserType:"chromium",viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const network=[];
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    let responseKind="grams", failPageTwo=true, emptyPageTwo=false;
    await context.route("**/*",async route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin==="https://search.openfoodfacts.org"){
        assert.equal(url.pathname,"/search");assert.equal(req.method(),"GET");assert.equal(req.postData(),null);
        for(const key of ["authorization","cookie","referer"])assert.ok(!req.headers()[key]);
        assert.match(url.searchParams.get("q"),/"Testmarke" AND "Hafer"/);
        const resultPage=Number(url.searchParams.get("page"));
        network.push("words:"+resultPage);
        const headers={"access-control-allow-origin":origin};
        await new Promise(resolve=>setTimeout(resolve,300));
        if(resultPage===2&&failPageTwo)return route.fulfill({status:503,headers,json:{}});
        if(resultPage===2&&emptyPageTwo)return route.fulfill({status:200,headers,json:{page:2,page_count:2,hits:[]}});
        return route.fulfill({status:200,headers,json:{page:resultPage,page_count:2,hits:[{
          code:resultPage===1?"12345678":"12345679",product_name:resultPage===1?"Hafer Keks":"Hafer Riegel",
          brands:["Testmarke"],countries:["en:germany"],categories:["en:cereals"],
        }]}});
      }
      if(url.origin==="https://world.openfoodfacts.org"){
        assert.equal(url.pathname,"/api/v2/product/"+code);assert.equal(req.method(),"GET");assert.equal(req.postData(),null);
        for(const key of ["authorization","cookie","referer"])assert.ok(!req.headers()[key]);
        network.push("barcode");
        const headers={"access-control-allow-origin":origin};
        await new Promise(resolve=>setTimeout(resolve,300));
        if(responseKind==="offline")return route.fulfill({status:503,headers,json:{}});
        if(responseKind==="missing")return route.fulfill({status:404,headers,json:{status:0}});
        return route.fulfill({status:200,headers,json:{status:1,code,product:{...baseProduct,countries_tags:responseKind==="foreignDrink"?["en:france"]:responseKind==="untaggedBread"?undefined:baseProduct.countries_tags,
          ...(responseKind==="untaggedBread"?{product_name_de:"Test Brot",categories_tags:["en:breads"]}:{}),
          nutrition_data_per:responseKind==="grams"||responseKind==="untaggedBread"?"100g":"100ml"}}});
      }
      if(url.origin!==fixture){network.push("unexpected "+url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:url.pathname==="/auth/v1/user"?authUser:[]});
    });
    try{
      const page=await context.newPage();page.setDefaultTimeout(11000);
      const online=page.locator('[data-bodyquest-product-web-search="foods"]');
      const scannerForm=async()=>{
        await page.goto(origin+"/health#health-food");
        await page.reload();
        await page.getByRole("link",{name:"Zum Barcode-Scanner",exact:true}).click();
        await online.getByRole("textbox",{name:"Strichcode (EAN/GTIN)",exact:true}).fill(code);
        await online.getByRole("button",{name:"Produkt per Strichcode suchen",exact:true}).click();
        await online.getByText("Barcode wird online gesucht …",{exact:true}).waitFor();
      };
      for(const kind of ["grams","volume","offline","missing","foreignDrink","untaggedBread"]){
        responseKind=kind;
        await scannerForm();
        if(kind==="offline"){
          await online.getByText(/Online-Datenbank antwortet gerade nicht/).waitFor();
          assert.equal(await online.getByRole("button",{name:"Produkt per Strichcode suchen",exact:true}).isEnabled(),true);
          await online.getByRole("button",{name:"Nach Produktnamen suchen",exact:true}).click();
          await page.waitForFunction(()=>document.activeElement?.getAttribute("type")==="search"&&document.activeElement?.closest('[data-bodyquest-product-web-search="foods"]'));
          assert.equal(await online.getByRole("searchbox").inputValue(),"");
          continue;
        }
        if(kind==="missing"){
          await online.getByText(/Kein passender Eintrag zu diesem Barcode/).waitFor();
          const manual=online.getByRole("button",{name:"Manuelle Eingabe öffnen",exact:true});
          await manual.click();
          await page.waitForFunction(()=>document.activeElement?.id==="health-meal-name");
          const meal=page.locator("#health-meal-name");
          const kcal=page.getByRole("spinbutton",{name:"Kalorien (kcal)",exact:true}).filter({visible:true});
          assert.equal(await meal.inputValue(),"");
          assert.equal(await kcal.inputValue(),"");
          await meal.fill("Vorhandener Entwurf");await kcal.fill("42");
          await manual.click();
          await page.waitForFunction(()=>document.activeElement?.id==="health-meal-name");
          assert.equal(await meal.inputValue(),"Vorhandener Entwurf");
          assert.equal(await kcal.inputValue(),"42");
          await online.getByRole("textbox",{name:"Strichcode (EAN/GTIN)",exact:true}).fill("");
          assert.equal(await manual.count(),0);
          continue;
        }
        if(kind==="foreignDrink"||kind==="untaggedBread"){
          const market=online.locator("[data-bodyquest-barcode-market-fallback]");
          await market.waitFor();
          assert.match(await market.textContent(),/Nur der Produktname ist übernehmbar/);
          assert.equal(await online.getByText(/42 kcal/).count(),0);
          assert.equal(await online.getByRole("checkbox",{name:/mit meiner Packung abgeglichen/}).count(),0);
          assert.equal(await online.getByRole("link",{name:/Produkt und Etikett bei Open Food Facts/}).getAttribute("href"),
            "https://de.openfoodfacts.org/produkt/"+code);
          if(kind==="untaggedBread"){
            await online.getByRole("button",{name:"Produktname zur manuellen Eingabe übernehmen",exact:true}).click();
            assert.equal(await page.locator("#health-meal-name").inputValue(),"Test Brot");
            for(const label of ["Kalorien (kcal)","Protein (g)","Kohlenhydrate (g)","Fett (g)"]){
              assert.equal(await page.getByRole("spinbutton",{name:label,exact:true}).filter({visible:true}).inputValue(),"");
            }
            continue;
          }
        }
        await online.getByText(/Als Getränk gefunden/).waitFor();
        const drink=page.locator("[data-bodyquest-drink-diary]");
        if(kind==="grams"||kind==="foreignDrink"){
          if(kind==="grams")await online.getByText(/Es wird nichts umgerechnet oder übernommen/).waitFor();
          await online.getByRole("link",{name:"Getränkenamen übernehmen und Etikett eintragen",exact:true}).click();
          assert.equal(await drink.getByRole("textbox",{name:"Getränkename",exact:true}).inputValue(),"Test Cola");
          assert.equal(await drink.getByRole("textbox",{name:"Kalorien (kcal) pro 100 ml",exact:true}).inputValue(),"");
        }else{
          const check=online.getByRole("checkbox",{name:/mit meiner Packung abgeglichen/});
          assert.ok(await online.getByRole("button",{name:"Geprüfte Angaben bei Getränke übernehmen",exact:true}).isDisabled());
          await check.check();
          await online.getByRole("link",{name:"Geprüfte Angaben bei Getränke übernehmen",exact:true}).click();
          await drink.getByText("Übernommen: Test Cola",{exact:true}).waitFor();
        }
        assert.equal(await drink.getByRole("textbox",{name:"Getrunkene Menge (ml)",exact:true}).inputValue(),"");
        assert.ok(await drink.getByRole("button",{name:"Getränk hinzufügen",exact:true}).isDisabled());
        assert.equal(new URL(page.url()).hash,"#health-water");
      }
      await page.goto(origin+"/health#health-food");
      await page.getByRole("link",{name:"Zum Barcode-Scanner",exact:true}).click();
      const query=online.getByRole("searchbox",{name:"Marke oder Produkt online suchen",exact:true});
      const result=online.getByRole("combobox",{name:"Online-Ergebnis auswählen",exact:true});
      const next=online.getByRole("button",{name:"Weitere Ergebnisse",exact:true});
      const previous=online.getByRole("button",{name:"Vorherige Seite",exact:true});
      const time=Date.now();
      await page.clock.setFixedTime(time);
      await query.fill("Testmarke Hafer");
      await query.press("Enter");
      await result.waitFor();
      assert.match(await result.innerText(),/Hafer Keks · Testmarke/);
      await result.selectOption("12345678");
      await online.getByRole("button",{name:"Produktname zur manuellen Eingabe übernehmen",exact:true}).waitFor();
      await page.clock.setFixedTime(time+7000);
      await next.click();
      assert.equal(await result.isDisabled(),true);
      await online.getByText(/Seite konnte nicht geladen werden/).waitFor();
      assert.match(await result.innerText(),/Hafer Keks · Testmarke/);
      assert.equal(await result.inputValue(),"");
      assert.equal(await next.isEnabled(),true);
      failPageTwo=false;
      await page.clock.setFixedTime(time+14000);
      await next.click();
      await previous.waitFor();
      assert.match(await result.innerText(),/Hafer Riegel · Testmarke/);
      assert.doesNotMatch(await result.innerText(),/Hafer Keks/);
      await page.clock.setFixedTime(time+21000);
      await previous.click();
      await next.waitFor();
      assert.match(await result.innerText(),/Hafer Keks · Testmarke/);
      emptyPageTwo=true;
      await page.clock.setFixedTime(time+28000);
      await next.click();
      await online.getByText(/Auf der angefragten Seite gibt es keine passenden Produkte/).waitFor();
      assert.match(await result.innerText(),/Hafer Keks · Testmarke/);
      assert.equal(await previous.count(),0);
      assert.deepEqual(network,[...Array(6).fill("barcode"),"words:1","words:2","words:2","words:1","words:2"]);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      console.log("Barcode lookup "+mode+": drink handoff, mismatch, confirmation, network failure, missing code, name-only market fallback and no auto-booking.");
    }finally{await context.close();}
  }
}finally{await browser.close();}
