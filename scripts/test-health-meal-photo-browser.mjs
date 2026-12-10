import assert from "node:assert/strict";
const {devices,chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3198";
const backend="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2,weight_kg:80,height_cm:180,age:28,notifications:{}};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for (const [mode,device] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]) {
    const context=await browser.newContext({...device,locale:"de-DE"});
    let calls=0;
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin&&url.pathname==="/api/health/meal-photo"){
        if(req.method()==="GET")return route.fulfill({json:{enabled:true}});
        assert.equal(req.method(),"POST");
        assert.equal(req.headers()["x-bodyquest-photo-consent"],"1");
        assert.equal(req.headers()["content-type"],"image/jpeg");
        assert.deepEqual([...req.postDataBuffer().subarray(0,2)],[255,216]);
        calls++;
        return route.fulfill({json:{ingredients:[{name:"Lachs",grams:125},{name:"gekochter Reis",grams:160},{name:"Nicht erkanntes Dressing",grams:20}],notes:"Grobe Schätzung vom Foto."}});
      }
      if(url.origin===origin)return route.continue();
      if(url.origin!==backend)return route.abort();
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      assert.equal(req.method(),"GET");
      return route.fulfill({status:200,headers,json:url.pathname==="/rest/v1/profiles"?profile:url.pathname==="/auth/v1/user"?user:[]});
    });
    try {
      const page=await context.newPage();
      await page.goto(origin+"/health#health-food");
      // The named heading is the stable anchor inside the quick entry panel.
      const panel=page.locator('[aria-labelledby="health-quick-meal"]');
      await panel.getByText("Foto einschätzen lassen",{exact:true}).click();
      const png=await page.evaluate(()=>{
        const c=document.createElement("canvas");c.width=320;c.height=240;
        const ctx=c.getContext("2d");ctx.fillStyle="#ca753d";ctx.fillRect(0,0,320,240);
        return c.toDataURL("image/png").split(",")[1];
      });
      await panel.locator('input[type="file"]').setInputFiles({name:"fixture.png",mimeType:"image/png",buffer:Buffer.from(png,"base64")});
      await panel.getByRole("img",{name:"Vorschau des ausgewählten Essensfotos"}).waitFor();
      const analyze=panel.getByRole("button",{name:"Foto analysieren",exact:true});
      assert.equal(await analyze.isDisabled(),true);
      assert.equal(calls,0);
      await panel.getByRole("checkbox").check();
      await analyze.click();
      await panel.getByText(/Bisher zugeordnet: ca\. 160 g · 208 kcal/).waitFor();
      assert.equal(calls,1);
      const save=panel.getByRole("button",{name:"Ins Tagebuch",exact:true});
      assert.equal(await save.isDisabled(),true);
      assert.equal(await panel.getByLabel("Gramm: Lachs, geräuchert",{exact:true}).count(),0);
      await panel.getByRole("button",{name:"Zutat zuordnen: Lachs",exact:true}).click();
      await panel.getByRole("button",{name:"Lachs, gegart",exact:true}).click();
      assert.equal(await panel.getByLabel("Gramm: Lachs, gegart",{exact:true}).inputValue(),"125");
      assert.equal(await save.isDisabled(),true);
      await panel.getByRole("button",{name:"Zutat weglassen: Nicht erkanntes Dressing",exact:true}).click();
      await panel.getByLabel("Gramm: Lachs, gegart",{exact:true}).fill("100");
      await panel.getByText(/Ca\. 260 g · 413 kcal/).waitFor();
      assert.equal(await save.isEnabled(),true);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
      await save.click();
      await panel.getByRole("button",{name:"Übernommen",exact:true}).waitFor();
      console.log("Photo review fixture passed:",mode);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
