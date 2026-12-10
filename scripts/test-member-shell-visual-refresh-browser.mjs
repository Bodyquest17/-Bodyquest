import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:12,streak:1};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [width,language] of [[320,"de"],[390,"ar"]]){
    const context=await browser.newContext({...devices["Pixel 7"],viewport:{width,height:780},locale:language,reducedMotion:"reduce"});
    const writes=[];
    await context.addInitScript(({session,language})=>{
      localStorage.setItem("bodyquest.locale",language);
      localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));
    },{session,language});
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin)return route.continue();
      if(url.origin!==fixture)return route.abort();
      const p=url.pathname,headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!["/rest/v1/rpc/arena_has_access","/rest/v1/rpc/get_today_missions","/rest/v1/rpc/goal_progress"].includes(p))writes.push(p);
      const body=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?user:p.endsWith("/arena_has_access")?false:p.endsWith("/goal_progress")?null:[];
      return route.fulfill({status:200,headers,json:body});
    });
    try {
      const page=await context.newPage(); page.setDefaultTimeout(12000);
      await page.goto(origin+"/dashboard");
      const dock=page.locator("[data-bodyquest-member-nav]"), main=page.locator("[data-bodyquest-member-scroll]");
      const training=page.locator("[data-bodyquest-dashboard-training]");
      await training.waitFor({state:"visible"});
      assert.equal(await training.getAttribute("href"),"/arena");
      assert.ok((await training.boundingBox()).height>=44);
      await dock.locator("[aria-current=page][href='/dashboard']").waitFor({state:"visible"});
      assert.equal(await dock.getAttribute("dir"),language==="ar"?"rtl":"ltr");
      assert.equal(await dock.getByRole("link").count(),5);
      const items=await dock.getByRole("link").evaluateAll(links=>links.map(a=>[a.getBoundingClientRect().width,a.getBoundingClientRect().height,Boolean(a.querySelector(".member-nav-icon[aria-hidden=true] svg"))]));
      assert.ok(items.every(([w,h,icon])=>w>=44&&h>=44&&icon));
      await training.click();
      await page.waitForURL(/\/arena$/);
      await dock.locator("[aria-current=page][href='/arena']").waitFor({state:"visible"});
      assert.equal(await dock.locator("[aria-current]").count(),1);
      const menu=page.locator("[data-bodyquest-section-menu]"), summary=menu.locator("summary");
      await summary.focus(); await page.keyboard.press("Enter");
      assert.equal(await menu.evaluate(el=>el.open),true);
      const link=menu.locator("a[href='#arena-workout-templates']");
      const labels=await link.evaluate(el=>({hasText:!!el.textContent.trim(),hiddenIcons:el.querySelectorAll("svg[aria-hidden=true]").length}));
      assert.deepEqual(labels,{hasText:true,hiddenIcons:2});
      await link.click();
      await page.waitForURL(/#arena-workout-templates$/);
      assert.equal(await menu.evaluate(el=>el.open),false);
      assert.equal(await main.evaluate(el=>el.scrollWidth<=el.clientWidth),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      assert.ok((await main.boundingBox()).y+(await main.boundingBox()).height<=(await dock.boundingBox()).y+1);
      assert.deepEqual(writes,[]);
      console.log("BodyQuest shell "+width+"px "+language+": one-tap training, localized labeled dock, 44px targets, exact active route, keyboard menu/hash, no sideways scrolling or writes.");
    } finally { await context.close(); }
  }
}finally{await browser.close();}
