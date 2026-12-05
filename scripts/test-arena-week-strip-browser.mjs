import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3040";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const now=new Date("2026-12-05T11:00:00Z");
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(+now/1000)+3600,user};
const workout=(id,completed_at)=>({id,completed_at,exercise_count:3,xp_awarded:6});
const rows=[
  workout("future","2026-12-05T18:00:00Z"),
  workout("today-a","2026-12-05T07:00:00Z"),
  workout("today-b","2026-12-04T23:15:00Z"),
  workout("oldest","2026-11-28T23:00:00Z"),
  workout("outside","2026-11-28T22:59:59Z"),
];
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});

try {
  for(const [name,opts] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const context=await browser.newContext({...opts,locale:"de-DE",timezoneId:"Europe/Berlin",reducedMotion:"reduce"});
    try {
      const writes=[];
      let attempts=0;
      const filters=[];
      let stale=false;
      let large=false;
      await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
      await context.route("**/*",route=>{
        const req=route.request(),url=new URL(req.url());
        if(url.origin===origin) return route.continue();
        if(url.origin!==fixture) return route.abort();
        const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
        const p=url.pathname;
        if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
        if(req.method()!=="GET"&&p!=="/rest/v1/rpc/arena_has_access") writes.push(p);
        if(p==="/rest/v1/arena_sessions"){
          filters.push(url.searchParams.get("user_id"));
          if(++attempts===1) return route.fulfill({status:500,headers,json:{message:"Fixture failure"}});
          assert.equal(req.method(),"GET");
          const weekly=url.searchParams.get("limit")==="101";
          if(weekly) assert.deepEqual(url.searchParams.getAll("completed_at"),["gte.2026-11-28T23:00:00.000Z","lte.2026-12-05T11:00:00.000Z"]);
          else assert.equal(url.searchParams.get("limit"),"10");
          const longWeek=Array.from({length:101},(_,i)=>workout("long-"+i,"2026-12-05T07:00:00Z"));
          return route.fulfill({status:200,headers,json:weekly?(large?longWeek:stale?[]:rows.slice(1,4)):rows});
        }
        const json=p==="/rest/v1/profiles"?{id:uid,username:"Fixture",level:2,onboarding_done:true,goals_secondary:[],total_xp:0}:
          p==="/auth/v1/user"?user:p.endsWith("/arena_has_access")?true:[];
        return route.fulfill({status:200,headers,json});
      });
      const page=await context.newPage();
      const pageErrors=[];
      page.on("pageerror",error=>pageErrors.push(error.message));
      await page.clock.setFixedTime(now);
      await page.goto(origin+"/arena");
      const history=page.getByRole("region",{name:"Deine letzten Workouts",exact:true});
      await history.getByText("Der Trainingsverlauf konnte nicht geladen werden.",{exact:true}).waitFor();
      await history.getByRole("button",{name:"Erneut laden",exact:true}).click();
      await history.getByText("5 Workouts · 15 Übungen · 30 Arena-XP",{exact:true}).waitFor();
      const strip=history.getByRole("list",{name:"Gespeicherte Workouts pro Tag",exact:true});
      assert.equal(await strip.count(),0);
      await history.getByRole("button",{name:"7 Tage",exact:true}).click();
      await history.getByText("3 Workouts · 9 Übungen · 18 Arena-XP",{exact:true}).waitFor();
      assert.equal(await strip.getByRole("listitem").count(),7);
      await strip.getByText("Sonntag, 29. November: 1 Workout",{exact:true}).waitFor();
      await strip.locator('[aria-current="date"]').getByText("Samstag, 5. Dezember: 2 Workouts",{exact:true}).waitFor();
      assert.equal(await strip.getByText(/: 0 Workouts$/).count(),5);
      assert.equal(await strip.locator('span[aria-hidden="true"]').getByText("0",{exact:true}).count(),5);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      await history.getByRole("button",{name:"Letzte 10",exact:true}).click();
      assert.equal(await strip.count(),0);
      stale=true;
      await page.reload();
      await history.getByRole("button",{name:"7 Tage",exact:true}).click();
      await history.getByText("In diesem Zeitraum ist kein Workout in der Liste.",{exact:true}).waitFor();
      assert.equal(await strip.getByText(/: 0 Workouts$/).count(),7);
      await history.getByRole("button",{name:"Letzte 10",exact:true}).click();
      await history.getByText("5 Workouts · 15 Übungen · 30 Arena-XP",{exact:true}).waitFor();
      large=true;
      await history.getByRole("button",{name:"7 Tage",exact:true}).click();
      await history.getByText("100 Workouts · 300 Übungen · 600 Arena-XP",{exact:true}).waitFor();
      await history.getByText("Die Wochenzahlen berücksichtigen höchstens die 100 neuesten Workouts.").waitFor();
      assert.equal(attempts>=6,true);
      assert.deepEqual(filters,Array(attempts).fill("eq."+uid));
      assert.equal(await history.locator("ul > li").count(),10);
      assert.deepEqual(writes,[]);
      assert.deepEqual(pageErrors,[]);
      console.log("Arena history",name,": retry, 7 local days across month boundary, no writes");
    } finally {await context.close();}
  }
} finally {await browser.close();}
