import assert from "node:assert/strict";
import {questProofCopy} from "../lib/quest-proof-locale.ts";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3168";
const backend="https://bq-fixture.invalid", uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",email:"fixture@example.invalid",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const id="a1111111-0000-0000-0000-000000000002";
const mission={id,mission_date:"2026-12-06",category:"kraft",title:"Originaltitel bleibt erhalten",description:"Originalbeschreibung bleibt erhalten.",difficulty:1,xp:5,status:"open",why:"Originaler Hinweis."};
const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a0yYAAAAASUVORK5CYII=","base64");
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [path,width] of [["/quests",320],["/dashboard",1280]]){
    const c=await browser.newContext(width===320?{...devices["Pixel 7"],viewport:{width,height:800}}:{viewport:{width,height:800}});
    await c.addInitScript(s=>{
      localStorage.setItem("bodyquest.locale","de");
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s));
    },session);
    const writes=[];
    let accept=false,status="open";
    await c.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==backend)return route.abort();
      const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(p.endsWith("/get_today_missions"))return route.fulfill({headers,json:[{...mission,status}]});
      if(p.endsWith("/goal_progress"))return route.fulfill({headers,json:{percent:0}});
      if(p.includes("/storage/v1/object/mission-proofs/")){
        writes.push("upload");
        return route.fulfill(accept?{headers,json:{Key:p}}:{headers,status:503,json:{message:"DO NOT LEAK INTERNAL ERROR"}});
      }
      if(p.endsWith("/submit_mission_proof")){
        const body=req.postDataJSON();
        assert.equal(body.p_mission_id,id);
        assert.match(body.p_image_path,new RegExp(`^${uid}/${id}/[a-f0-9-]+[.]png$`));
        writes.push("submit");
        status="pending";
        return route.fulfill({headers,json:true});
      }
      return route.fulfill({headers,json:p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?user:[]});
    });
    const page=await c.newPage();
    await page.goto(origin+path);
    const choose=lang=>page.evaluate(lang=>{
      localStorage.setItem("bodyquest.locale",lang);
      window.dispatchEvent(new Event("bodyquest:locale"));
    },lang);
    const dialog=page.getByRole("dialog",{name:questProofCopy.de.title,exact:true});
    await page.getByRole("button",{name:questProofCopy.de.upload,exact:true}).waitFor({timeout:20000});
    await page.getByRole("button",{name:questProofCopy.de.upload,exact:true}).click();
    await dialog.waitFor();
    for(const [lang,copy] of Object.entries(questProofCopy)){
      await choose(lang);
      const current=page.getByRole("dialog",{name:copy.title,exact:true});
      await current.getByRole("button",{name:copy.close,exact:true}).waitFor();
      assert.equal(await current.getAttribute("lang"),lang);
      assert.equal(await current.getAttribute("dir"),lang==="ar"?"rtl":"ltr");
      assert.ok(await current.getByText(copy.instructions,{exact:true}).isVisible());
      assert.ok(await current.getByText(mission.title,{exact:true}).isVisible());
      assert.ok(await current.getByRole("button",{name:copy.submit,exact:true}).isDisabled());
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
    }
    const ru=questProofCopy.ru, en=questProofCopy.en;
    let active=page.getByRole("dialog",{name:ru.title,exact:true});
    const pick=(dialog,filename,mimeType,buffer)=>dialog.locator('input[type="file"]').setInputFiles({name:filename,mimeType,buffer});
    await pick(active,"unsupported.txt","text/plain",Buffer.from("invalid"));
    if(path==="/dashboard")await active.getByRole("button",{name:ru.submit,exact:true}).click();
    await active.getByRole("alert").filter({hasText:ru.type}).waitFor();
    await choose("en");
    active=page.getByRole("dialog",{name:en.title,exact:true});
    await active.getByRole("alert").filter({hasText:en.type}).waitFor();
    assert.deepEqual(writes,[]);
    await pick(active,"fixture.png","image/png",png);
    if(path==="/quests"){
      await active.getByRole("img",{name:en.alt}).waitFor();
      await active.getByRole("button",{name:en.remove,exact:true}).click();
      assert.ok(await active.getByRole("button",{name:en.submit,exact:true}).isDisabled());
      await pick(active,"fixture.png","image/png",png);
    }
    await active.getByRole("button",{name:en.submit,exact:true}).click();
    await active.getByText(en.uploadError,{exact:true}).waitFor();
    assert.equal(await active.getByText(/DO NOT LEAK/).count(),0);
    assert.deepEqual(writes,["upload"]);
    accept=true;
    await active.getByRole("button",{name:en.submit,exact:true}).click();
    await page.getByText(en.success,{exact:true}).waitFor();
    assert.equal(await page.getByRole("dialog",{name:en.title,exact:true}).count(),0);
    if(path==="/quests")await page.getByRole("button",{name:"Under review 1",exact:true}).click();
    await page.getByText(en.reviewing,{exact:true}).waitFor();
    assert.deepEqual(writes,["upload","upload","submit"]);
    await choose("ru");
    await page.getByText(ru.success,{exact:true}).waitFor();
    await page.getByText(ru.reviewing,{exact:true}).waitFor();
    await c.close();
    console.log(`${path}: ${width}px, all ten locales, Arabic RTL, preserved mission data, translated validation/upload errors, proof success, mocked storage only.`);
  }
}finally{await browser.close();}
