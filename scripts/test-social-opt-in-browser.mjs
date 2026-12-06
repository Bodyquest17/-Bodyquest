import assert from "node:assert/strict";
const { chromium, devices } = await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3066", backend="https://bq-fixture.invalid";
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin)) throw new Error("Run only against the local fixture build.");
const uid="11111111-0000-4000-8000-000000000001";
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{}};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [name,opts] of [["desktop",{viewport:{width:1360,height:850}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:800}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE"});
    const writes=[];
    let failRead=true, failWrite=false;
    let row={instagram:null,tiktok:"privat_test",linkedin:"bestehend-test",share_instagram:false,share_tiktok:false,share_linkedin:true};
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url()),p=url.pathname;
      if(url.origin===origin) return route.continue();
      if(url.origin!==backend) return route.abort();
      const headers={"access-control-allow-origin":origin,"access-control-allow-headers":"*","access-control-allow-methods":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(p==="/rest/v1/bq_profile_social_links"){
        if(req.method()==="POST"){
          assert.equal(req.postDataJSON().user_id,uid);
          if(failWrite) return route.fulfill({status:400,headers,json:{message:"Fixture save failure"}});
          row=req.postDataJSON();writes.push(row);return route.fulfill({status:201,headers});
        }
        assert.equal(url.searchParams.get("user_id"),"eq."+uid);
        if(failRead){failRead=false;return route.fulfill({status:400,headers,json:{message:"Fixture read failure"}});}
        return route.fulfill({status:200,headers,json:[row]});
      }
      if(p==="/rest/v1/profiles") return route.fulfill({status:200,headers,json:{
        id:uid,username:"Fixture",level:5,total_xp:1500,onboarding_done:true,goals_secondary:[],notifications:{},is_public:true,show_in_leaderboard:true,
      }});
      return route.fulfill({status:200,headers,json:[]});
    });
    try {
      const page=await context.newPage();
      await page.goto(origin+"/profil#profile-social");
      const section=page.getByRole("region",{name:"Social Media",exact:true});
      const insta=section.getByRole("checkbox",{name:"Instagram im Athletenprofil anzeigen"});
      const linked=section.getByRole("checkbox",{name:"LinkedIn im Athletenprofil anzeigen"});
      const tiktok=section.getByRole("checkbox",{name:"TikTok im Athletenprofil anzeigen"});
      await section.getByRole("alert").getByText("Social-Media-Links konnten nicht geladen werden. Es wurde nichts geändert.").waitFor();
      assert.equal(await section.getByLabel("Instagram",{exact:true}).count(),0);
      assert.equal(writes.length,0);
      await section.getByRole("button",{name:"Erneut laden"}).click();
      await insta.waitFor();
      assert.equal(await insta.isChecked(),false);
      assert.equal(await linked.isChecked(),true);
      assert.equal(await tiktok.isChecked(),false);
      await section.getByLabel("Instagram",{exact:true}).fill("@test_fixture");
      assert.equal(await insta.isChecked(),false);
      const save=section.getByRole("button",{name:"Links und Sichtbarkeit speichern"});
      await section.getByLabel("TikTok",{exact:true}).fill("@privat_neu");
      await section.getByLabel("LinkedIn",{exact:true}).fill("updated-bq");
      failWrite=true;
      await save.click();
      await section.getByRole("alert").getByText("Änderungen konnten nicht gespeichert werden. Deine Eingaben sind noch da.").waitFor();
      assert.equal(writes.length,0);
      assert.equal(await section.getByLabel("Instagram",{exact:true}).inputValue(),"@test_fixture");
      assert.equal(await section.getByLabel("TikTok",{exact:true}).inputValue(),"@privat_neu");
      assert.equal(await section.getByLabel("LinkedIn",{exact:true}).inputValue(),"updated-bq");
      failWrite=false;
      await save.click();
      await section.getByText("Social-Media-Einstellungen gespeichert.").waitFor();
      assert.equal(writes.length,1);
      assert.equal(writes[0].share_instagram,false);
      assert.equal(writes[0].share_linkedin,true);
      assert.equal(writes[0].share_tiktok,false);
      assert.equal(writes[0].instagram,"test_fixture");
      assert.equal(writes[0].tiktok,"privat_neu");
      assert.equal(writes[0].linkedin,"updated-bq");
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      await insta.check();await save.click();
      await section.getByText("Social-Media-Einstellungen gespeichert.").waitFor();
      assert.equal(writes.length,2);
      assert.equal(writes[1].share_instagram,true);
      await page.reload();await insta.waitFor();
      assert.equal(await insta.isChecked(),true);
      await insta.uncheck();await save.click();
      await section.getByText("Social-Media-Einstellungen gespeichert.").waitFor();
      assert.equal(writes.length,3);
      assert.equal(writes[2].share_instagram,false);
      if(name==="mobile"){
        const labels = {
          en:"Save links and visibility", tr:"Bağlantıları ve görünürlüğü kaydet", ar:"حفظ الروابط وإعدادات ظهورها",
          fr:"Enregistrer les liens et leur visibilité", es:"Guardar enlaces y visibilidad", it:"Salva link e visibilità",
          pl:"Zapisz linki i widoczność", uk:"Зберегти посилання та видимість", ru:"Сохранить ссылки и видимость",
          de:"Links und Sichtbarkeit speichern"
        };
        const panel=page.locator("#profile-social");
        await panel.getByLabel("Instagram",{exact:true}).fill("@still_unsaved");
        for(const [code,label] of Object.entries(labels)){
          await page.evaluate(code=>{
            localStorage.setItem("bodyquest.locale",code);
            dispatchEvent(new Event("bodyquest:locale"));
          },code);
          await panel.getByRole("button",{name:label,exact:true}).waitFor();
          assert.equal(await panel.getAttribute("lang"),code);
          assert.equal(await panel.getAttribute("dir"),code==="ar"?"rtl":"ltr");
          assert.equal(await panel.getByLabel("Instagram",{exact:true}).inputValue(),"@still_unsaved");
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
        }
        assert.equal(writes.length,3);
      }
      console.log("New profile links private, explicit sharing + withdrawal, existing choices intact: "+name);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
