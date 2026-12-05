import assert from "node:assert/strict";
import {questDay} from "../lib/adaptiveQuests.mjs";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3060";
const backend="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",level:8,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:2440,weight_kg:80,height_cm:180,age:28,notifications:{}};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const missions=Array.from({length:9},(_,i)=>({id:"nav-fixture-"+i, mission_date:questDay(),title:"Scroll-Fixture "+i,description:"Nur im lokalen Browsertest",category:"kraft",difficulty:1, xp:25,status:"open"}));
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [label,opts] of [["desktop",{viewport:{width:1280,height:840}}],["Schmale-Mobilansicht",{...devices["iPhone 14"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==backend) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/get_today_missions")?missions:[];
      return route.fulfill({status:200,headers,json});
    });
    try{
      const page=await context.newPage();
      await page.goto(origin+"/dashboard");
      const nav=page.locator("[data-bodyquest-member-nav]");
      const coach=page.getByRole("button",{name:"BodyQuest Health-Coach öffnen"});
      await nav.waitFor();
      await page.getByText("Scroll-Fixture 0",{exact:true}).first().waitFor();
      const snapshot=()=>page.evaluate(()=>{
        const nav=document.querySelector("[data-bodyquest-member-nav]");
        const scroller=document.querySelector("[data-bodyquest-member-scroll]");
        const coach=document.querySelector("[data-bodyquest-coach-launcher] button");
        return {offset:scroller.scrollTop,overflow:scroller.scrollHeight-scroller.clientHeight,rootY:window.scrollY,
          bottom:nav.getBoundingClientRect().bottom,top:nav.getBoundingClientRect().top,height:window.innerHeight,
          position:getComputedStyle(nav).position,coachBottom:coach.getBoundingClientRect().bottom};
      });
      const first=await snapshot();
      assert.equal(first.position,"static");
      assert.ok(first.overflow>150,JSON.stringify(first));
      assert.ok(Math.abs(first.bottom-first.height)<3,JSON.stringify(first));
      assert.ok(first.coachBottom<first.top);
      for(const ratio of [.2,.7,1,.4,0]){
        await page.locator("[data-bodyquest-member-scroll]").evaluate((el,n)=>{el.scrollTop=(el.scrollHeight-el.clientHeight)*n;},ratio);
        const here=await snapshot();
        assert.equal(here.rootY,0);
        assert.equal(here.top,first.top);
        assert.equal(here.bottom,first.bottom);
        assert.equal(here.coachBottom,first.coachBottom);
        assert.ok(Math.abs(here.offset-here.overflow*ratio)<2,JSON.stringify(here));
      }
      await page.setViewportSize({width:opts.viewport.width,height:opts.viewport.height-140});
      await page.waitForFunction(()=>Math.abs(document.querySelector("[data-bodyquest-member-nav]").getBoundingClientRect().bottom-window.innerHeight)<3);
      const resized=await snapshot();
      assert.ok(Math.abs(resized.bottom-resized.height)<3,JSON.stringify(resized));
      assert.ok(resized.coachBottom<resized.top);
      assert.equal(await coach.isVisible(),true);
      await page.locator("[data-bodyquest-member-scroll]").evaluate(el=>{el.scrollTop=500;});
      await nav.locator('a[href="/quests"]').click();
      await page.waitForURL(/\/quests$/);
      await page.waitForFunction(()=>document.querySelector("[data-bodyquest-member-scroll]")?.scrollTop===0);
      assert.equal(await nav.locator('a[href="/quests"]').getAttribute("aria-current"),"page");
      assert.equal(await nav.locator("a").count(),5);
      assert.deepEqual(await nav.locator("a").evaluateAll(links=>links.map(a=>a.getAttribute("href"))),
        ["/dashboard","/quests","/arena","/health","/profil"]);
      assert.equal(await nav.locator("a").evaluateAll(links=>links.every(a=>{
        const label=a.querySelector("span");
        return a.clientWidth>=44 && a.clientHeight>=44 && label.scrollWidth<=label.clientWidth;
      })),true);
      const group=page.locator("[data-bodyquest-section-menu]");
      const summary=group.locator("summary");
      await summary.click();
      await group.getByRole("link",{name:"Challenges",exact:true}).click();
      await page.waitForURL(/\/challenges$/);
      assert.equal(await nav.locator('a[href="/quests"]').getAttribute("aria-current"),"location");
      assert.equal(await group.evaluate(el=>el.open),false);
      await summary.click();
      await group.getByRole("link",{name:"Rangliste",exact:true}).click();
      await page.waitForURL(/\/leaderboard$/);
      assert.equal(await nav.locator('a[href="/quests"]').getAttribute("aria-current"),"location");
      await page.goBack();
      await page.waitForURL(/\/challenges$/);
      await nav.locator('a[href="/arena"]').click();
      await page.waitForURL(/\/arena$/);
      await summary.click();
      await group.getByRole("link",{name:"Übungsbibliothek",exact:true}).click();
      await page.waitForURL(/#arena-exercise-guide$/);
      await page.getByRole("heading",{name:"Übungsbibliothek",exact:true}).waitFor();
      assert.equal(await group.evaluate(el=>el.open),false);
      await page.goBack();
      await page.waitForURL(/\/arena$/);
      await nav.locator('a[href="/profil"]').click();
      await page.waitForURL(/\/profil$/);
      await summary.click();
      assert.deepEqual(await group.getByRole("link").evaluateAll(links=>links.map(a=>a.getAttribute("href"))),
        ["#profile-preferences","#profile-social","#profile-privacy","#profile-goal","/premium"]);
      await group.getByRole("link",{name:"Privatsphäre",exact:true}).click();
      await page.waitForURL(/#profile-privacy$/);
      await page.getByRole("heading",{name:"Privatsphäre & Benachrichtigungen",exact:true}).waitFor();
      await nav.locator('a[href="/dashboard"]').click();
      await page.waitForURL(/\/dashboard$/);
      await summary.click();
      await group.getByRole("link",{name:"Mitteilungen",exact:true}).click();
      await page.waitForURL(/\/mitteilungen$/);
      assert.equal(await nav.locator('a[href="/dashboard"]').getAttribute("aria-current"),"location");
      await page.goto(origin+"/health#health-food");
      await page.getByRole("heading",{name:"Ernährung",exact:true}).waitFor();
      assert.ok(Math.abs((await snapshot()).bottom-(await snapshot()).height)<3);
      await summary.click();
      await group.getByRole("link",{name:"Schritte",exact:true}).click();
      await page.waitForURL(/#health-steps$/);
      await page.getByRole("heading",{name:"Schritte",exact:true}).waitFor();
      console.log("Five section dock "+label+": dashboard scroll both directions, resize, coach position, tab navigation and nutrition deep link.");
    }finally{await context.close();}
  }
}finally{await browser.close();}
