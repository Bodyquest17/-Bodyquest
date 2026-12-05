import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.MAIL_TEST_ORIGIN??"http://127.0.0.1:3028";
const fixture="https://bq-fixture.invalid";
const ids={alice:"11111111-0000-4000-8000-000000000001",bob:"11111111-0000-4000-8000-000000000002",admin:"11111111-0000-4000-8000-000000000003"};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  for(const [mode,device] of [["desktop",{}],["mobile",devices["Pixel 7"]]]) {
    const rows={alice:[],bob:[]}, broadcasts=[];
    let next=1, apiCalls=[];
    const context=async (name)=>{
      const ctx=await browser.newContext(device);
      const admin=name==="admin";
      const token={access_token:"fixture-"+name,refresh_token:"fixture",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:{id:ids[name],aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{}}};
      await ctx.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),token);
      await ctx.route("**/*",route=>{
        const req=route.request(), url=new URL(req.url());
        if(url.origin===origin) return route.continue();
        if(url.origin!==fixture) return route.abort();
        const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
        if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
        const json=(out,status=200)=>route.fulfill({status,headers,json:out});
        if(url.pathname==="/rest/v1/profiles")return json({id:ids[name],username:name,onboarding_done:true,goals_secondary:[],notifications:{},total_xp:0,level:1});
        if(!url.pathname.includes("/rpc/bq_mail_"))return json([]);
        const method=url.pathname.split("/").at(-1).slice(8);
        const args=req.postDataJSON()??{};
        apiCalls.push([name,method,args]);
        if(method==="status")return json({is_admin:admin,is_active:true});
        if(method==="athletes" && admin) return json(Object.keys(rows).map(a=>({athlete_id:ids[a],display_name:a,last_message:null})));
        const athlete=admin?Object.keys(rows).find(a=>ids[a]===args.p_athlete):name;
        if(method==="thread")return json(rows[athlete]??[]);
        if(method==="announcements" && !admin)return json(broadcasts);
        if(method==="send" && rows[athlete]) {
          rows[athlete].unshift({id:next++,body:args.p_body,from_team:admin,sent_at:new Date().toISOString()});
          return route.fulfill({status:204,headers});
        }
        if(method==="broadcast" && admin) {
          broadcasts.unshift({id:next++,body:args.p_body,sent_at:new Date().toISOString()});
          return json(2);
        }
        return json({code:"42501"},403);
      });
      return ctx;
    };
    const [aliceCtx,bobCtx,adminCtx]=await Promise.all(Object.keys(ids).map(context));
    const [alice,bob,admin]=await Promise.all([aliceCtx,bobCtx,adminCtx].map(ctx=>ctx.newPage()));
    if (process.env.MAIL_TEST_EXPECT_DISABLED === "1") {
      await alice.goto(origin+"/profil");
      await alice.getByRole("heading",{name:"Mein Profil"}).waitFor();
      assert.equal(await alice.getByRole("link",{name:/Nachrichten Dem BodyQuest-Team schreiben/}).count(),0);
      await alice.goto(origin+"/mitteilungen");
      await alice.getByRole("heading",{name:"Mitteilungen"}).waitFor();
      assert.equal(await alice.getByRole("link",{name:"Nachrichten und Ankündigungen"}).count(),0);
      await admin.goto(origin+"/admin");
      await admin.getByRole("link",{name:"Mitglieder",exact:true}).waitFor();
      assert.equal(await admin.getByRole("link",{name:"Nachrichten",exact:true}).count(),0);
      for (const [page,path] of [[alice,"/nachrichten"],[admin,"/admin/nachrichten"]]){
        const response=await page.goto(origin+path);
        assert.equal(response.status(),404);
      }
      assert.equal(apiCalls.length,0);
      await Promise.all([aliceCtx,bobCtx,adminCtx].map(c=>c.close()));
      console.log(`BodyQuest mail ${mode} disabled: links absent, direct paths 404, zero mail RPCs.`);
      continue;
    }
    await alice.goto(origin+"/profil");
    await alice.getByRole("link",{name:/Nachrichten Dem BodyQuest-Team schreiben/}).click();
    await alice.getByLabel("Deine Nachricht").fill("Frage von Alice");
    await alice.getByRole("button",{name:"Senden",exact:true}).click();
    await alice.getByText("Nachricht gesendet.",{exact:true}).waitFor();
    await alice.getByText("Frage von Alice",{exact:true}).waitFor();
    await bob.goto(origin+"/nachrichten");
    await bob.getByText(/noch keine Nachrichten/).waitFor();
    assert.equal(await bob.getByText("Frage von Alice",{exact:true}).count(),0);
    await admin.goto(origin+"/admin");
    await admin.getByRole("link",{name:"Nachrichten",exact:true}).click();
    await admin.getByRole("button",{name:"alice",exact:true}).click();
    await admin.getByText("Frage von Alice",{exact:true}).waitFor();
    await admin.getByLabel("Deine Nachricht").fill("Private Antwort");
    await admin.getByRole("button",{name:"Senden",exact:true}).click();
    await admin.getByText("Private Antwort",{exact:true}).waitFor();
    await alice.getByRole("button",{name:"Unterhaltung aktualisieren"}).click();
    await alice.getByText("Private Antwort",{exact:true}).waitFor();
    await admin.getByRole("button",{name:"bob",exact:true}).click();
    await admin.getByLabel("Deine Nachricht").fill("Proaktive Nachricht");
    await admin.getByRole("button",{name:"Senden",exact:true}).click();
    await admin.getByText("Proaktive Nachricht",{exact:true}).waitFor();
    await bob.getByRole("button",{name:"Unterhaltung aktualisieren"}).click();
    await bob.getByText("Proaktive Nachricht",{exact:true}).waitFor();
    assert.equal(await bob.getByText("Private Antwort",{exact:true}).count(),0);
    await admin.getByRole("button",{name:"Nachricht an alle",exact:true}).click();
    await admin.getByLabel("Text der Ankündigung").fill("Neue Monatsmission");
    await admin.getByRole("button",{name:"Vorschau",exact:true}).click();
    assert.equal(apiCalls.filter(x=>x[1]==="broadcast").length,0);
    await admin.getByRole("button",{name:"An alle senden",exact:true}).click();
    await admin.getByText("Veröffentlicht für 2 Athletenkonten.",{exact:true}).waitFor();
    assert.equal(apiCalls.filter(x=>x[1]==="broadcast").length,1);
    for(const page of [alice,bob]){
      await page.getByRole("button",{name:"Ankündigungen",exact:true}).click();
      await page.getByText("Neue Monatsmission",{exact:true}).waitFor();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
    }
    await bob.goto(origin+"/admin/nachrichten");
    await bob.getByText(/nur für freigeschaltete Admins/).waitFor();
    assert.equal(await bob.getByRole("button",{name:"Nachricht an alle"}).count(),0);
    await Promise.all([aliceCtx,bobCtx,adminCtx].map(c=>c.close()));
    console.log(`BodyQuest mail ${mode}: member/Admin entry, reply, proactive DM, private separation, broadcast preview + confirmation, member denied admin.`);
  }
} finally { await browser.close(); }
