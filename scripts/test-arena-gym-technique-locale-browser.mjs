import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture athlete",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
 const ctx=await browser.newContext({viewport:{width:320,height:800}});
 await ctx.addInitScript(session=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session)),session);
 const api=[];
 await ctx.route("**/*",route=>{
   const rq=route.request(), url=new URL(rq.url());
   if(url.origin===origin) return route.continue();
   if(url.origin!==fixture) return route.abort();
   api.push([rq.method(),url.pathname]);
   const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
   if(rq.method()==="OPTIONS") return route.fulfill({status:204,headers});
   let json=[];
   if(url.pathname.endsWith("/profiles")) json=profile;
   if(url.pathname.endsWith("/arena_has_access")) json=true;
   return route.fulfill({status:200,headers,json});
 });
 const page=await ctx.newPage();
 await page.goto(origin+"/arena?uebung=gym-01");
 const cases=[
 ["de","Stell den Sitz so ein"],
 ["en","Adjust the seat so the handles"],
 ["ru","Отрегулируй сиденье так"],
 ["ar","Stell den Sitz so ein","التعليمات بالألمانية"]
 ];
 for(const [language,cue,fallback] of cases){
  await page.evaluate(lang=>{localStorage.setItem("bodyquest.locale",lang);window.dispatchEvent(new Event("bodyquest:locale"));},language);
  const a=page.locator("[data-arena-technique-text]");
  await a.getByText(cue,{exact:false}).waitFor();
  assert.equal(await a.getAttribute("lang"),language);
  assert.equal(await a.locator("ol li").count(),3);
  assert.equal(await a.locator("ol").evaluate(el=>el.closest("[lang]")?.getAttribute("lang")),fallback?"de":language);
  if(fallback)await a.getByText(fallback,{exact:true}).waitFor();
  else assert.equal(await a.locator("[data-arena-technique-fallback]").count(),0);
 }
 await page.goto(origin+"/arena?uebung=gym-14");
 await page.evaluate(()=>{localStorage.setItem("bodyquest.locale","ru");window.dispatchEvent(new Event("bodyquest:locale"));});
 const a=page.locator("[data-arena-technique-text]");
 await a.getByText("Подостная мышца",{exact:false}).waitFor();
 assert.equal(await a.getByRole("link",{name:"Источник"}).getAttribute("href"),"https://pubmed.ncbi.nlm.nih.gov/23302754/");
 await page.goto(origin+"/arena?uebung=gym-25");
 await page.getByText("страховочными упорами",{exact:false}).waitFor();
 await page.goto(origin+"/arena?uebung=bodyweight-06");
 await page.getByText("Инструкция на немецком",{exact:true}).waitFor();
 assert.equal(api.every(([m,p])=>m==="GET"||m==="OPTIONS"||p.endsWith("/arena_has_access")),true);
 console.log("Exact Gym exercise cues swap DE, EN and RU on mobile, RTL German fallback is marked, source links preserved, no real requests.");
} finally {await browser.close();}
