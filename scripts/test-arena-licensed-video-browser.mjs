import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3086", fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture athlete",level:2,age:28,weight_kg:80,goal_primary:"kraft",goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
 const ctx=await browser.newContext({locale:"de-DE",viewport:{width:320,height:800}});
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
 for(const [id,kind,author,filename,version=1,width=768] of [
  ["bodyweight-07","recorded","Danielflefil","kniebeugen-mit-pause-flefil-commons",1,640],
   ["gym-lying-ez-triceps-extension","recorded","Goulart (wger)","trizepsstrecken-sz-stange-wger",1,640],
  ["gym-dumbbell-rear-foot-elevated-split-squat","recorded","Goulart (wger)","bulgarische-kniebeuge-kurzhanteln-wger",1,640],
  ["gym-17","recorded","Goulart (wger)","bizepscurls-kabel-wger",1,640],
  ["machine-biceps","recorded","Goulart (wger)","bizepscurl-maschine-wger",1,640],
  ["gym-08","recorded","Goulart (wger)","brustgestuetztes-rudern-wger",1,640],
  ["leg-abduction","recorded","Goulart (wger)","hueftabduktion-maschine-wger",1,640],
  ["machine-hip-adduction","recorded","심으뜸의 마이너스 라이프 (Euddeume)","hueftadduktion-maschine-commons",1,640],
  ["bodyweight-12","recorded","심으뜸의 마이너스 라이프 (Euddeume)","glute-bridge-commons",1,640],
  ["bodyweight-13","recorded","심으뜸의 마이너스 라이프 (Euddeume)","glute-bridge-einbeinig-commons",1,640],
  ["bodyweight-19","recorded","심으뜸의 마이너스 라이프 (Euddeume)","bird-dog-commons",1,640],
  ["home-bent-knee-hip-extension","recorded","심으뜸의 마이너스 라이프 (Euddeume)","beinheben-vierfuessler-commons",1,640],
  ["bodyweight-01","recorded","Ketut Subiyanto","wandliegestuetze-pexels",1,640],
  ["gym-26","recorded","Goulart (wger)","rumaenisches-kreuzheben-wger",1,640],
  ["gym-dumbbell-pullover","recorded","Goulart (wger)","kurzhantel-ueberzug-wger",1,640],
  ["quad-stretch-standing","recorded","Ketut Subiyanto","vorderer-oberschenkel-wand-pexels",1,640],
  ["recovery-seated-hamstring-hinge","recorded","Pressmaster","oberschenkelrueckseite-stuhl-pexels",1,640],
  ["standing-band-pull-apart","recorded","Pavel Danilyuk","band-pull-apart-brusthoehe-pexels",1,640],
  ["single-suitcase-carry","recorded","Taco Fleur","einarmiges-koffertragen-fleur-commons",1,640],
  ["gym-two-kettlebell-front-squat","recorded","Taco Fleur","frontkniebeuge-zwei-kettlebells-fleur-commons",1,480],
  ["home-band-hip-hinge","recorded","Antoni Shkraba","hueftbeuge-trainingsband-pexels",1,360],
  ["wall-calf","recorded","Ketut Subiyanto","wadendehnung-wand-pexels",1,640],
  ["easy-walk","recorded","Msrmesa","zuegiges-gehen-commons",1,640],
  ["dance-no-jumps","recorded","Kampus Production","tanzen-ohne-spruenge-pexels",1,640],
  ["cardio-shadowboxing-no-contact","recorded","RDNE Stock project","schattenboxen-pexels",1,640],
  ["recovery-seated-butterfly","recorded","Pavel Danilyuk","schmetterlingssitz-pexels",1,640],
  ["bodyweight-11","recorded","Pavel Danilyuk","split-squat-pexels",1,360],
  ["recovery-shoulder-roll","recorded","Pavel Danilyuk","schultern-kreisen-pexels",1,360],
  ["bodyweight-25","recorded","심으뜸의 마이너스 라이프 (Euddeume)","superman-halten-commons",1,640],
  ["half-kneeling-hip-flexor","recorded","심으뜸의 마이너스 라이프 (Euddeume)","hueftbeuger-halbkniestand-commons",1,640],
  ["recovery-child-pose-reach","recorded","심으뜸의 마이너스 라이프 (Euddeume)","ruecken-fersensitz-commons",1,640],
  ["gym-kneeling-ab-wheel-rollout","recorded","MART PRODUCTION","bauchroller-kniestand-pexels",1,640],
  ["recovery-walk","recorded","Msrmesa","recovery-lockeres-ausgehen-commons",1,640],
  ["gym-standing-barbell-curl","recorded","Pavel Danilyuk","langhantel-bizepscurl-pexels",1,640],
  ["cardio-step-jack-no-jump","recorded","심으뜸의 마이너스 라이프 (Euddeume)","step-jack-ohne-sprung-commons",1,640],
  ["recovery-roller-front-thigh","recorded","심으뜸의 마이너스 라이프 (Euddeume)","oberschenkelvorderseite-rolle-commons",1,640],
  ["recovery-roller-glutes","recorded","심으뜸의 마이너스 라이프 (Euddeume)","gesaess-rolle-commons",1,640],
  ["recovery-glute","recorded","심으뜸의 마이너스 라이프 (Euddeume)","gesaess-dehnung-liegend-commons",1,640],
  ["cardio-independent-pedal-stepper","recorded","심으뜸의 마이너스 라이프 (Euddeume)","stepper-trittflaechen-commons",1,640],
  ["supine-hamstring","recorded","심으뜸의 마이너스 라이프 (Euddeume)","oberschenkelrueckseite-liegend-commons",1,640],
  ["hack-squat-sled","recorded","Goulart (wger)","hackenschmidt-kniebeuge-wger",1,640],
   ["machine-seated-row","recorded","Goulart (wger)","rudern-maschine-wger",1,640],
   ["gym-14","recorded","Goulart (wger)","reverse-butterfly-wger",1,640],
   ["gym-19","recorded","Goulart (wger)","trizepsstrecken-ueber-kopf-wger",1,640],
   ["standing-dumbbell-shrug","recorded","Goulart (wger)","schulterheben-kurzhanteln-wger",1,640],
   ["gym-11","recorded","Goulart (wger)","schulterpresse-maschine-wger",1,640],
   ["gym-22","recorded","Goulart (wger)","beinbeuger-sitzend-wger",1,640],
   ["gym-23","recorded","Goulart (wger)","beinbeuger-liegend-wger",1,640],
   ["gym-02","recorded","FitnessScape","bankdruecken",2],
  ["gym-25","recorded","FitnessScape","langhantel-kniebeuge",1],
  ["calisthenics-pull-up","recorded","FitnessScape","klimmzug-obergriff",1],
  ["gym-03","recorded","Timothy B. Gantner (Gantner626)","schraegbank-kurzhantel",1],
  ["gym-12","recorded","Pavel Danilyuk","schulterdruecken-kurzhantel",1],
  ["bodyweight-03","recorded","Ketut Subiyanto","liegestuetze-boden",1],
  ["calisthenics-plank-walkup","recorded","Aliaksei Masiukevich","unterarmstuetz-wechsel",1],
  ["bodyweight-16","recorded","Pavel Danilyuk","unterarmstuetz",1],
  ["gym-15","recorded","Gustavo Fring","bizepscurls-kurzhantel",1],
  ["gym-06","recorded","Anil Sharma","latzug-gerade-stange",1],
  ["gym-18","recorded","Tima Miroshnichenko","trizepsdruecken-kabel",1,432],
  ["gym-20","recorded","Igor Vieira","beinpresse",1],
  ["cardio-rowing-ergometer","recorded","Tima Miroshnichenko","ruderergometer",1],
  ["cardio-basic-jump-rope","recorded","cottonbro studio","seilspringen",1,432],
  ["gym-07","recorded","Pavel Danilyuk","sitzrudern-kabel",1],
  ["bodyweight-17","recorded","Klaus Nielsen","seitstuetz",1,432],
  ["elliptical","recorded","Anil Sharma","crosstrainer",1,432],
  ["cardio-battle-rope-alternating-waves","recorded","Julio Lopez","trainingsseil-wellen",1,432],
  ["knee-push-up", "recorded", "Gustavo Fring", "liegestuetz-auf-knien", 1, 768],
  ["bodyweight-08", "recorded", "Mikhail Nilov", "ausfallschritt-rueckwaerts", 1, 432],
  ["bodyweight-09", "recorded", "Aliaksei Masiukevich", "ausfallschritt-vorwaerts", 1, 768],
  ["bodyweight-02", "recorded", "RDNE Stock project", "liegestuetze-erhoeht", 1, 768],
  ["gym-21", "recorded", "NoomaN YolchU", "beinstrecker", 1, 768],
  ["gym-04", "recorded", "Antoni Shkraba", "butterfly-maschine", 1, 768],
  ["gym-captains-chair-knee-raise", "recorded", "Julia Larson", "knieheben-unterarmstuetz", 1, 432],
  ["calisthenics-parallel-bar-dip", "recorded", "Pavel Danilyuk", "dips-parallelbarren", 1, 768],
  ["gym-16", "recorded", "Antoni Shkraba", "hammercurls-kurzhantel", 1, 432],
  ["gym-medball-overhead-slam", "recorded", "Kakhraman Nazarov", "medizinball-slam", 1, 768],
  ["gym-05", "recorded", "Exercise video by Your Move", "fliegende-kabelzug", 1, 432],
  ["gym-10", "recorded", "Exercise video by Your Move", "face-pulls-seil", 1, 432],
  ["gym-13", "recorded", "Exercise video by Your Move", "seitheben-kurzhantel", 1, 432],
  ["gym-24", "recorded", "Exercise video by Your Move", "goblet-kniebeuge-kurzhantel", 1, 432],
  ["cable-lateral", "recorded", "Exercise video by Your Move", "seitheben-einarmig-kabelzug", 1, 432],
  ["cable-hammer", "recorded", "Exercise video by Your Move", "hammercurls-seilzug", 1, 432],
  ["mobility-cat-cow", "recorded", "Anastasia Shuraeva", "katze-kuh-vierfuessler", 1, 432],
  ["cardio-air-bike-arms-and-legs", "recorded", "Tima Miroshnichenko", "airbike-arme-beine", 1, 432],
  ["cardio-pool-easy-front-crawl", "recorded", "James keou", "kraulschwimmen-locker", 1, 544],
  ["bike-outdoor-easy", "recorded", "Ali Alcántara", "radfahren-ebene-strecke", 1, 360],
  ["bodyweight-22", "recorded", "olia danilevich", "mountain-climbers-langsam", 1, 360],
  ["stationary-bike","recorded","shaand jiafitness","ergometer-locker",1],
  ["bodyweight-06","recorded","Gustavo Fring","kniebeuge-eigengewicht",2],
  ["cardio-controlled-jumping-jack","recorded","Polina Tankilevitch","hampelmann",1,432],
 ]){
   await page.goto(origin+"/arena?uebung="+id);
   const v=page.locator(`[data-arena-technique-video="${id}"]`);
   await v.waitFor();
   assert.equal(await v.getAttribute("data-arena-technique-media-kind"),kind);
   const el=v.locator("video");
   assert.equal(await el.getAttribute("preload"),"none");
   assert.equal(await el.getAttribute("src"),`/arena-media/${filename}-technik-v${version}.mp4`);
   assert.equal(await el.evaluate(node=>node.paused),true);
   if(author){
     const credit=v.getByRole("link",{name:author,exact:true});
     await credit.waitFor();
     if(author==="Exercise video by Your Move"){
       assert.equal(await credit.getAttribute("href"),"https://ymove.app/exercise-api");
       assert.equal(await v.locator("iframe").count(),0);
     }
   }
   else assert.equal(await v.getByRole("link").count(),0);
   await el.evaluate(node=>{node.muted=true;return node.play();});
   await page.waitForFunction(()=>document.querySelector("video")?.currentTime>0.15);
   if(author)assert.equal(await el.evaluate(node=>node.videoWidth),width);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 }
 await page.goto(origin+"/arena?uebung=gym-01");
 const chest=page.locator('[data-arena-technique-video="gym-01"]');
 await chest.waitFor();
 assert.equal(await chest.getAttribute("data-arena-technique-media-kind"),"recorded");
 assert.match(await chest.innerText(),/drück die Griffe nach vorne/);
 assert.match(await chest.innerText(),/CDC stellen die Aufnahme kostenlos zur Verfügung/);
 assert.equal(await chest.getByRole("link").count(),0);
 assert.equal(await page.locator("iframe").count(),0);
 assert.equal(await page.locator("[data-arena-external-technique]").count(),0);
 const press=chest.locator("video");
 assert.equal(await press.getAttribute("src"),"/arena-media/brustpresse-technik-v2.mp4");
 assert.equal(await press.evaluate(v=>v.paused && v.muted && v.controls),true);
 await press.evaluate(v=>v.play());
 await page.waitForFunction(()=>document.querySelector('[data-arena-technique-video="gym-01"] video')?.currentTime>0.15);
 await press.evaluate(v=>{v.currentTime=18});
 await page.waitForFunction(()=>document.querySelector('[data-arena-technique-video="gym-01"] video')?.currentTime>18.15);
 assert.equal(await press.evaluate(v=>v.videoWidth),320);
 assert.equal((await ctx.request.get(origin+"/arena-media/brustpresse-technik-v1.mp4")).status(),404);
 await page.goto(origin+"/arena?uebung=gym-09");
 assert.equal(await page.locator("[data-arena-technique-video]").count(),0);
  assert.equal(api.every(([m,p])=>m==="GET"||m==="OPTIONS"||p.endsWith("/arena_has_access")),true);
 console.log("Video controls, local playback, credits, inline chest press and all other registered clips, portrait/landscape aspect and a no-video exercise verified at 320px.");
} finally {await browser.close();}
