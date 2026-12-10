import {arenaVariedGuideMoves} from "../lib/arenaVariedGuideMoves.mjs";
import {arenaEverydayGuideMoves} from "../lib/arenaEverydayGuideMoves.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {arenaGuide} from "../lib/arenaGuide.mjs";
import {arenaGymFreshMoves} from "../lib/arenaGymFreshMoves.mjs";
import {arenaHomeFreshMoves} from "../lib/arenaHomeFreshMoves.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// Local membership, API and storage fixtures only. No account or train/XP updates.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3018";
const fixture="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const profile={id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:2};
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const start=source.indexOf("[",source.indexOf(" = ",source.indexOf("export const starterExercises")));
const workout=JSON.parse(source.slice(start,source.lastIndexOf("]")+1));
const records=[...workout,...arenaGuide];
assert.equal(new Set(records.map(e=>e.slug)).size,273);
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
const newStrengthSlugs=new Set([...arenaGymFreshMoves,...arenaHomeFreshMoves].map(({exercise})=>exercise.slug));
const limit=process.env.ARENA_VARIETY==="1"?arenaVariedGuideMoves.map(({exercise})=>exercise):process.env.ARENA_PHASE2==="1"?arenaEverydayGuideMoves.map(({exercise})=>exercise):process.env.ARENA_FRESH_STRENGTH==="1"?records.filter(e=>newStrengthSlugs.has(e.slug)):process.env.ARENA_CALISTHENICS==="1"?records.filter(e=>e.slug.startsWith("calisthenics-")):process.env.ARENA_SMOKE==="1"?records.filter(e=>[
  "gym-06","gym-02","gym-20","gym-21","gym-12","bodyweight-02","bodyweight-05","bodyweight-27","seated-band-row","aqua-walk","stationary-bike","chair-pillow-squeeze","standing-band-pull-apart","seated-hip-rotation-switch","side-lying-external-rotation","wall-tibialis-raise","supine-cross-knee-rotation","recovery-child-pose-reach","low-impact-box-step","standing-dumbbell-shrug","mobility-ankle-knee-to-wall","cardio-seated-side-toe-tap","recovery-cross-body-shoulder","mobility-quadruped-elbow-open","mobility-seated-thoracic-extension","cardio-rowing-ergometer","cardio-step-jack-no-jump","recovery-side-lying-quad","recovery-supported-breathing","mobility-thread-needle","mobility-seated-ankle-tilt","cardio-treadmill-gentle-incline","cardio-seated-arm-ergometer","recovery-seated-butterfly","recovery-wall-calf-bent-knee","mobility-cat-cow","mobility-seated-palm-turn","mobility-single-arm-circles","mobility-supported-standing-foot-roll","mobility-90-90-hip-hinge","mobility-shoulder-towel-assisted-reach","mobility-prone-forearm-chest-lift","mobility-seated-chin-glide","mobility-seated-elbow-bend-and-open","cardio-independent-pedal-stepper","cardio-recumbent-bike","cardio-air-bike-arms-and-legs","cardio-skierg-double-pole","cardio-stairmill-continuous","cardio-battle-rope-alternating-waves","cardio-basic-jump-rope","cardio-seated-alternating-forward-reach","cardio-three-point-foot-tap","cardio-two-foot-lateral-line-hop","cardio-controlled-jumping-jack","cardio-v-step-floor","cardio-shallow-water-jog-in-place","cardio-lateral-step-over-platform","cardio-rear-toe-tap-with-reach","cardio-seated-side-knee-and-rib","recovery-roller-calf","recovery-roller-front-thigh","recovery-roller-back-thigh","recovery-roller-glutes","recovery-roller-upper-back-supported","recovery-soft-ball-sole","recovery-soft-ball-wall-upper-back","recovery-seated-neck-forward-release","recovery-biceps-wall-low-reach","recovery-supported-front-shin","recovery-standing-hip-flexor-supported","recovery-seated-toe-extension","recovery-seated-finger-open-close","recovery-seated-upper-back-hug","recovery-side-lying-rib-reach","recovery-prone-resting-breath","recovery-supported-arm-pendulum","recovery-seated-palm-self-massage","recovery-standing-soft-arm-breath",
].includes(e.slug)):records;
const expectedEffects={
  "recovery-roller-calf":"data-clip-recovery-pad","recovery-roller-front-thigh":"data-clip-recovery-pad",
  "recovery-roller-back-thigh":"data-clip-recovery-pad","recovery-roller-glutes":"data-clip-recovery-pad",
  "recovery-roller-upper-back-supported":"data-clip-recovery-pad","recovery-soft-ball-sole":"data-clip-recovery-pad",
  "recovery-soft-ball-wall-upper-back":"data-clip-recovery-pad","recovery-prone-resting-breath":"data-clip-spine-curve",
  "recovery-seated-finger-open-close":"data-clip-palm","recovery-seated-palm-self-massage":"data-clip-palm",
  "cardio-independent-pedal-stepper":"data-clip-pedals","cardio-recumbent-bike":"data-clip-pedals",
  "cardio-air-bike-arms-and-legs":"data-clip-levers","cardio-skierg-double-pole":"data-clip-cable",
  "cardio-battle-rope-alternating-waves":"data-clip-rope-waves","cardio-basic-jump-rope":"data-clip-jump-rope",
  "gym-06":"data-clip-cable-bar","gym-02":"data-clip-barbell","gym-20":"data-clip-foot-plate","gym-21":"data-clip-ankle-roller",
  "mobility-cat-cow":"data-clip-spine-curve","mobility-prone-forearm-chest-lift":"data-clip-spine-curve","mobility-seated-palm-turn":"data-clip-palm","mobility-shoulder-towel-assisted-reach":"data-clip-band",
  "seated-band-row":"data-clip-band","standing-band-pull-apart":"data-clip-band","cardio-rowing-ergometer":"data-clip-cable",
};

async function run(label,device) {
  const context=await browser.newContext({...device,reducedMotion:"reduce"});
  const writes=[];
  try {
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",route=>{
      const req=route.request(), url=new URL(req.url());
      if(url.origin===origin) return route.continue();
      if(url.origin!==fixture) return route.abort();
      const p=url.pathname;
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
      if(req.method()!=="GET"&&!p.endsWith("/arena_has_access")) writes.push(p);
      const json=p==="/rest/v1/profiles"?profile:p==="/auth/v1/user"?authUser:p.endsWith("/arena_has_access")?true:[];
      return route.fulfill({status:200,headers,json});
    });
    const page=await context.newPage();
    await page.goto(origin+"/arena");
    await page.getByRole("heading",{name:"Trainings-Arena"}).waitFor();
    for(const entry of limit) {
      const expected=getTechniqueClip(entry.slug);
      const search=page.getByRole("searchbox",{name:"Übungen suchen"});
      await search.fill(entry.slug);
      const details=page.locator(`[data-arena-exercise="${entry.slug}"]`).first();
      await details.locator(":scope > summary").click({timeout:4000});
      const explanation=details.locator("[data-arena-technique-text]");
      assert.ok((await explanation.innerText()).length>=60,entry.slug);
      const anatomy=details.locator("[data-bodyquest-exercise-anatomy]");
      // The details toggle updates React asynchronously on touch viewports.
      await anatomy.waitFor({state:"visible",timeout:4000});
      assert.ok(await anatomy.locator('[data-muscle-role="primary"]').count(),entry.slug);
      if(entry.slug==="recovery-soft-ball-sole"||entry.slug==="recovery-seated-palm-self-massage"){
        const zone=entry.slug==="recovery-soft-ball-sole"?"feet":"hands";
        assert.ok(await anatomy.locator(`[data-muscle-role="primary"][data-muscle-zone="${zone}"]`).count(),entry.slug);
      }
      const clip=details.locator("[data-bodyquest-technique-clip]");
      await clip.locator("summary").waitFor({state:"visible",timeout:4000});
      assert.ok(await clip.evaluate(el=>Boolean(el.nextElementSibling?.querySelector("[data-arena-technique-text]"))),entry.slug);
      await clip.locator("summary").click();
      const figure=clip.getByRole("img",{name:"Schematische Figur: "+expected.title,exact:true});
      await figure.waitFor({timeout:4000});
      const frame=await figure.innerHTML();
      const marker=expectedEffects[entry.slug]&&figure.locator(`[${expectedEffects[entry.slug]}]`).first();
      const markerBefore=entry.slug==="mobility-cat-cow"&&marker?await marker.locator("path").first().getAttribute("d"):null;
      for(const i of [1,2]){
        await clip.getByRole("button",{name:`Phase ${i+1}: ${expected.labels[i]}`,exact:true}).click();
        assert.equal(await clip.locator("[data-technique-phase]").getAttribute("data-technique-phase"),String(i),entry.slug);
        assert.equal(await clip.getByText(expected.cues[i],{exact:true}).count()>0|| (await clip.innerText()).includes(expected.cues[i]),true,entry.slug);
        if(i===1){
          assert.notEqual(await figure.innerHTML(),frame,entry.slug);
          if(markerBefore&&marker) assert.notEqual(await marker.locator("path").first().getAttribute("d"),markerBefore,entry.slug);
        }
      }
      if(expectedEffects[entry.slug]) assert.ok(await figure.locator(`[${expectedEffects[entry.slug]}]`).count(),entry.slug);
      if(label==="mobile") assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,entry.slug);
      await details.locator(":scope > summary").click();
    }
    if(process.env.ARENA_CALISTHENICS==="1"){
      const search=page.getByRole("searchbox",{name:"Übungen suchen"});
      for(const [alias,slug] of [["parallel bar dip","calisthenics-parallel-bar-dip"],["hanging knee raises","calisthenics-hanging-knee-raise"],["tuck l sit","calisthenics-tuck-support"]]){
        await search.fill(alias);
        await page.locator(`[data-arena-exercise="${slug}"] > summary`).first().waitFor({timeout:4000});
      }
    }
    assert.deepEqual(writes,[]);
    console.log(`Arena ${label}: ${limit.length} entries, explanation, anatomy, distinct poses, phase controls, no writes.`);
  } finally { await context.close(); }
}
try {
  await Promise.all([run("desktop",{viewport:{width:2140,height:840}}),run("mobile",{...devices["Pixel 7"],viewport:{width:360,height:800}})]);
} finally { await browser.close(); }
