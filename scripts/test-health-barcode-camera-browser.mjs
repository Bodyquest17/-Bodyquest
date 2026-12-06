import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3019";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,calorie_target:2000,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
const code="4008287943344";
const data={code,product_name_de:"Test Müsliriegel",categories_tags:["en:snacks"],countries_tags:["en:germany"],nutrition_data_per:"100g",
  nutriments:{"energy-kcal_100g":400,fat_100g:10,carbohydrates_100g:65,proteins_100g:12}};
function barcodeBits(ean){
  const L=["0001101","0011001","0010011","0111101","0100011","0110001","0101111","0111011","0110111","0001011"];
  const invert=s=>s.replace(/./g,c=>c==="0"?"1":"0");
  const parity=["LLLLLL","LLGLGG","LLGGLG","LLGGGL","LGLLGG","LGGLLG","LGGGLL","LGLGLG","LGLGGL","LGGLGL"];
  return "101"+[...ean.slice(1,7)].map((d,i)=>parity[Number(ean[0])][i]==="L"?L[Number(d)]:[...invert(L[Number(d)])].reverse().join("")).join("")+
    "01010"+[...ean.slice(7)].map(d=>invert(L[Number(d)])).join("")+"101";
}
try{
  for(const [mode,device] of [["desktop",{}],["mobile",{...devices["iPhone 13"],defaultBrowserType:"chromium",viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...device,locale:"de-DE",timezoneId:"Europe/Berlin"});
    const network=[],lookup=[];
    await context.addInitScript(({s,bits})=>{
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
      window.bqCallCount=0;window.bqTracks=[];window.bqCameraMode="denied";
      window.bqMakePhoto=(barcode)=>{
        const canvas=document.createElement("canvas");canvas.width=640;canvas.height=300;
        const c=canvas.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,640,300);
        if(barcode){c.fillStyle="#000";[...bits].forEach((value,i)=>{if(value==="1")c.fillRect(80+i*5,35,5,220);});}
        return canvas;
      };
      Object.defineProperty(navigator.mediaDevices,"getUserMedia",{configurable:true,value:async constraints=>{
        window.bqCallCount++;
        if(constraints.audio!==false)throw Error("unexpected mic");
        if(window.bqCameraMode==="denied")throw new DOMException("Test blocked","NotAllowedError");
        const canvas=window.bqMakePhoto(window.bqCameraMode==="barcode");
        const stream=canvas.captureStream(10);
        window.bqTracks.push(...stream.getTracks());
        setTimeout(()=>{const c=canvas.getContext("2d");c.fillStyle="#fff";c.fillRect(0,0,1,1);},150);
        return stream;
      }});
    },{s:session,bits:barcodeBits(code)});
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin==="https://search.openfoodfacts.org"){
        assert.equal(req.method(),"GET");assert.equal(req.postData(),null);
        network.push("name");assert.match(url.searchParams.get("q"),/Alpro/);
        return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},json:{page:1,page_count:1,hits:[]}});
      }
      if(url.origin==="https://world.openfoodfacts.org"){
        assert.equal(url.pathname,"/api/v2/product/"+code);assert.equal(req.method(),"GET");assert.equal(req.postData(),null);
        for(const key of ["authorization","cookie","referer"])assert.ok(!req.headers()[key]);
        network.push("barcode");lookup.push(url.pathname);
        return route.fulfill({status:200,headers:{"access-control-allow-origin":origin},json:{status:1,code,product:data}});
      }
      if(url.origin!==fixture){network.push("unexpected "+url.origin);return route.abort();}
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:url.pathname==="/auth/v1/user"?authUser:[]});
    });
    try{
      const page=await context.newPage();page.setDefaultTimeout(11000);
      await page.goto(origin+"/health#health-food");
      const online=page.locator('[data-bodyquest-product-web-search="foods"]');
      const scanner=online.locator("[data-bodyquest-barcode-camera]");
      const open=()=>page.getByRole("link",{name:"Zum Barcode-Scanner",exact:true}).click();
      const camera=()=>scanner.getByRole("button",{name:"Barcode scannen",exact:true});
      await open();
      await camera().waitFor();
      await page.waitForFunction(()=>document.activeElement?.id==="health-barcode");
      assert.equal(await page.evaluate(()=>window.bqCallCount),0);
      assert.deepEqual(network,[]);
      const term=online.getByRole("searchbox",{name:"Marke oder Produkt online suchen",exact:true});
      const wordButton=online.getByRole("button",{name:"Online suchen",exact:true});
      assert.equal(await wordButton.isDisabled(),true);
      await term.fill("A");assert.equal(await wordButton.isDisabled(),true);
      await term.fill("Alpro");assert.equal(await wordButton.isEnabled(),true);
      await term.press("Enter");
      await online.getByText(/keine passenden Produkte/).waitFor();
      assert.deepEqual(network,["name"]);
      await camera().click();
      await scanner.getByText(/Kamerazugriff nicht erlaubt/).waitFor();
      assert.deepEqual(network,["name"]);
      const input=scanner.getByLabel("Barcode-Foto verwenden",{exact:true});
      async function photo(contains){
        const url=await page.evaluate(flag=>window.bqMakePhoto(flag).toDataURL("image/png"),contains);
        await input.setInputFiles({name:"barcode-fixture.png",mimeType:"image/png",buffer:Buffer.from(url.split(",")[1],"base64")});
      }
      await photo(false);
      await scanner.getByText(/Barcode im Foto nicht lesbar/).waitFor();
      assert.deepEqual(network,["name"]);
      await photo(true);
      await scanner.getByText("Barcode erkannt: "+code,{exact:true}).waitFor();
      await online.getByLabel("Online-Ergebnis auswählen",{exact:true}).waitFor();
      await online.getByText(/400 kcal.*Eiweiß 12 g/).waitFor();
      assert.equal(await online.getByRole("button",{name:"Geprüfte Angaben übernehmen",exact:true}).isDisabled(),true);
      assert.deepEqual(lookup,["/api/v2/product/"+code]);

      await page.reload();
      await camera().waitFor();
      await page.evaluate(()=>{window.bqCameraMode="barcode";});
      await camera().click();
      await scanner.getByText("Barcode erkannt: "+code,{exact:true}).waitFor();
      await page.waitForFunction(()=>window.bqTracks.length===1&&window.bqTracks.every(t=>t.readyState==="ended"));
      await online.getByLabel("Online-Ergebnis auswählen",{exact:true}).waitFor();
      await page.evaluate(()=>{window.bqCameraMode="blank";});
      await camera().click();
      await scanner.getByText(/Halte den Barcode ruhig/).waitFor();
      await online.locator(":scope > summary").click();
      await page.waitForFunction(()=>window.bqTracks.length===2&&window.bqTracks.every(t=>t.readyState==="ended"));
      assert.deepEqual(network,["name","barcode","barcode"]);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      console.log("Barcode camera "+mode+": direct name search, image and live decode, permission fallback, camera closed, code-only network.");
    }finally{await context.close();}
  }
}finally{await browser.close();}
