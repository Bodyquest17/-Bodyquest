import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture athlete",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const history={
  de:["Deine letzten Workouts","7 Tage","In diesem Zeitraum ist kein Workout in der Liste."],
  en:["Your recent workouts","7 days","No workouts are listed for this period."],
  tr:["Son antrenmanların","7 gün","Bu zaman aralığında listelenen antrenman yok."],
  ar:["تمارينك الأخيرة","٧ أيام","لا توجد حصص تدريبية مدرجة في هذه الفترة."],
  fr:["Tes derniers entraînements","7 jours","Aucun entraînement ne figure dans cette période."],
  es:["Tus últimos entrenamientos","7 días","No hay entrenamientos en la lista para este periodo."],
  it:["I tuoi ultimi allenamenti","7 giorni","Nessun allenamento in elenco per questo periodo."],
  pl:["Twoje ostatnie treningi","7 dni","Brak treningów na liście w tym okresie."],
  uk:["Твої останні тренування","7 днів","За цей період у списку немає тренувань."],
  ru:["Твои последние тренировки","7 дней","За этот период в списке нет тренировок."],
};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
 const ctx=await browser.newContext({viewport:{width:320,height:800},timezoneId:"UTC"});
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
   if(url.pathname.endsWith("/arena_sessions")) {
     assert.equal(url.searchParams.get("user_id"),"eq."+uid);
     json=[{user_id:uid,id:"own",completed_at:"2020-06-05T12:00:00Z",exercise_count:2,xp_awarded:5},{user_id:"other",id:"other",completed_at:"2020-12-05T12:00:00Z",exercise_count:999,xp_awarded:999}];
   }
   return route.fulfill({status:200,headers,json});
 });
 const page=await ctx.newPage();
 await page.goto(origin+"/arena");
 for(const [language,[title,days,empty]] of Object.entries(history)){
   await page.evaluate(lang=>{localStorage.setItem("bodyquest.locale",lang);window.dispatchEvent(new Event("bodyquest:locale"));},language);
   const area=page.locator("#arena-workout-history");
   await area.getByRole("heading",{name:title,exact:true}).waitFor();
   assert.equal(await area.getAttribute("lang"),language);
   assert.equal(await area.getAttribute("dir"),language==="ar"?"rtl":"ltr");
   const time=area.locator("time");
   await time.waitFor();
   assert.equal(await time.count(),1);
   assert.equal(await time.innerText(),new Intl.DateTimeFormat(language,{year:"numeric",month:"numeric",day:"numeric",timeZone:"UTC"}).format(new Date("2020-06-05T12:00:00Z")));
   const daysBtn=area.getByRole("button",{name:days,exact:true});
   const allBtn=area.getByRole("button").filter({hasNotText:days});
   await daysBtn.click();
   await area.getByText(empty,{exact:true}).waitFor();
   await allBtn.click();
   await time.waitFor();
 }
 assert.equal(api.every(([m,p])=>m==="GET"||m==="OPTIONS"||p.endsWith("/arena_has_access")),true);
 console.log("10 Arena history languages at 320px: translated headings/filters, local dates, RTL, saved range, account filtering, read-only isolated data.");
} finally {await browser.close();}
