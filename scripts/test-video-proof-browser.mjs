import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {mkdtemp, rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");

// Requires a local Next.js build with the video flag and the fixture Supabase origin.
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3013", fixture="https://bq-fixture.invalid";
const dir=await mkdtemp(join(tmpdir(),"bq-proof-media-"));
const clip=join(dir,"test.webm");
const audio=join(dir,"audio-only.webm");
const mp4=join(dir,"synthetic-h264.mp4");
const uid="11111111-0000-0000-0000-000000000001";
const missionId="33333333-0000-0000-0000-000000000003";
const authUser={id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"};
const mission={id:missionId,mission_date:"2026-12-04",category:"kraft",title:"Test-Mission",description:"Nur Testdaten",difficulty:1,xp:10,status:"open",why:null};
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:authUser};
const photo={name:"sample.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jLRsAAAAASUVORK5CYII=","base64")};
let browser;
try {
  execFileSync("ffmpeg",["-loglevel","error","-f","lavfi","-i","color=c=gold:s=64x64:r=10","-t","1","-c:v","libvpx","-an",clip]);
  execFileSync("ffmpeg",["-loglevel","error","-f","lavfi","-i","sine=frequency=440","-t","1","-c:a","libopus","-vn",audio]);
  execFileSync("ffmpeg",["-loglevel","error","-f","lavfi","-i","color=c=red:s=64x64:r=10","-t","1","-c:v","libx264","-profile:v","baseline","-pix_fmt","yuv420p","-movflags","+faststart","-an",mp4]);
  browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
  for (const [mode,device] of [["desktop",{}],["mobile",devices["Pixel 7"]]]) {
    const context=await browser.newContext(device);
    const calls=[];
    let failVideo=true, pending=false, admin=false, authChanged=false, pathFromUpload="", videoUploads=0;
    await context.addInitScript(s=>localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(s)),session);
    await context.route("**/*",async route=>{
      const req=route.request(), url=new URL(req.url());
      if (url.origin===origin) return route.continue();
      if (url.origin!==fixture) return route.abort();
      const p=url.pathname, method=req.method();
      const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
      if (method==="OPTIONS") return route.fulfill({status:204,headers});
      calls.push([method,p,req.headers()["content-type"]]);
      const respond=(json,status=200)=>route.fulfill({status,headers,json});
      if (p==="/auth/v1/user") return respond(authChanged?{...authUser,id:"99999999-0000-0000-0000-000000000009"}:authUser);
      if (p==="/rest/v1/profiles") return respond({id:uid,username:"Fixture",onboarding_done:true,goals_secondary:[],total_xp:0,level:1});
      if (p.endsWith("/get_today_missions")) return respond([{...mission,status:pending?"pending":"open"}]);
      if (p==="/rest/v1/daily_missions") return respond([]);
      if (p.endsWith("/is_bodyquest_admin")) return respond(admin);
      if (p.endsWith("/get_pending_mission_proofs")) return respond([{id:uid,mission_id:missionId,user_id:uid,image_path:"@video/"+pathFromUpload,status:"pending",title:mission.title,xp:10,created_at:"2026-12-04T20:00:00Z"}]);
      if (/^\/storage\/v1\/object\/(mission-proofs|bodyquest-mission-videos)\//.test(p) && method==="POST") {
        const [,, , , bucket,...parts]=p.split("/");
        pathFromUpload=parts.join("/");
        if (bucket==="bodyquest-mission-videos") {
          videoUploads++;
          const transport=req.headers()["content-type"]??"";
          if(transport.startsWith("multipart/form-data")){
            assert.match(req.postDataBuffer()?.toString("latin1")??"",/Content-Type: video\/webm/i);
          }else assert.equal(transport,"video/webm");
        }
        return respond({Key:bucket+"/"+pathFromUpload});
      }
      if (p==="/storage/v1/object/mission-proofs" && method==="DELETE") return respond([]);
      if (p.includes("/object/sign/") && method==="POST") {
        assert.equal(admin,true);
        assert.equal(req.postDataJSON().expiresIn,600);
        assert.equal(p,"/storage/v1/object/sign/bodyquest-mission-videos/"+pathFromUpload);
        return respond({signedURL:"/fixture/signed.webm"});
      }
      if (p==="/storage/v1/fixture/signed.webm") return route.fulfill({headers,contentType:"video/webm",body:await readFile(clip)});
      if (p.endsWith("/bq_submit_mission_video")) {
        assert.deepEqual(req.postDataJSON(),{p_mission_id:missionId,p_video_path:pathFromUpload});
        if (failVideo) { failVideo=false; return respond({code:"P0001",message:"Fixture: erneuter Versuch nötig"},400); }
        pending=true;
        return respond(null);
      }
      if (p.endsWith("/submit_mission_proof")) {
        assert.deepEqual(req.postDataJSON(),{p_mission_id:missionId,p_image_path:pathFromUpload});
        return respond(null);
      }
      return respond([]);
    });
    const page=await context.newPage();
    await page.goto(origin+"/quests");
    const open=()=>page.getByRole("button",{name:"Nachweis hochladen",exact:true}).click();
    const input=page.locator('input[type="file"]');
    const submit=page.getByRole("button",{name:"Nachweis zur Prüfung einreichen"});
    const countWrites=()=>calls.filter(x=>/storage\/v1\/object|submit_mission/.test(x[1])).length;
    await open();
    await input.setInputFiles(audio);
    await page.getByRole("dialog").getByRole("alert").filter({hasText:"Videospur"}).waitFor();
    assert.equal(await submit.isDisabled(),true);
    assert.equal(countWrites(),0);
    await input.setInputFiles({name:"broken.webm",mimeType:"video/webm",buffer:Buffer.from("invalid media")});
    await page.getByRole("dialog").getByRole("alert").filter({hasText:"nicht öffnen"}).waitFor();
    assert.equal(await submit.isDisabled(),true);
    await input.setInputFiles({name:"missing-mime.webm",mimeType:"application/octet-stream",buffer:await readFile(clip)});
    await page.waitForFunction(()=>{
      const button=document.querySelector("[role=dialog] button.btn-primary.w-full");
      return button?.textContent?.includes("Nachweis zur Prüfung") && !button.disabled;
    });
    assert.equal(countWrites(),0);
    await page.getByRole("button",{name:"Video entfernen"}).click();
    assert.equal(await submit.isDisabled(),true);
    const probe=await page.evaluate(()=>document.createElement("video").canPlayType('video/mp4; codecs="avc1.42E01E"'));
    if(probe){
      await input.setInputFiles({name:"synthetic-iphone.MP4",mimeType:"",buffer:await readFile(mp4)});
      await page.waitForFunction(()=>!document.querySelector("[role=dialog] button.btn-primary.w-full")?.disabled);
      await page.getByRole("button",{name:"Video entfernen"}).click();
      assert.equal(countWrites(),0);
    }
    await input.setInputFiles({name:"missing-mime.webm",mimeType:"application/octet-stream",buffer:await readFile(clip)});
    authChanged=true;
    await submit.click();
    await page.getByRole("dialog").getByRole("alert").filter({hasText:"Konto hat gewechselt"}).waitFor();
    assert.equal(countWrites(),0);
    authChanged=false;
    await submit.click();
    await page.getByRole("dialog").getByRole("alert").filter({hasText:"erneuter Versuch"}).waitFor();
    assert.equal(calls.some(([method])=>method==="DELETE"),false);
    assert.equal(videoUploads,1);
    await page.getByText("Video-Vorschau · privat hochgeladen, Einreichung offen").waitFor();
    await submit.click();
    await page.getByText("Nachweis wird geprüft",{exact:true}).waitFor();
    assert.match(pathFromUpload,/\.webm$/);
    assert.equal(videoUploads,1,"Retry reuses the already uploaded video");
    const adminPage=await context.newPage();
    await adminPage.goto(origin+"/admin");
    await adminPage.getByRole("heading",{name:"Zugriff verweigert"}).waitFor();
    assert.equal(calls.some(([,p])=>p.includes("/object/sign/")),false);
    admin=true;
    await adminPage.reload();
    await adminPage.locator("[data-bodyquest-admin-proof-video] video").waitFor();
    const player=adminPage.locator("[data-bodyquest-admin-proof-video] video");
    assert.match(await player.getAttribute("src"),/^https:\/\/bq-fixture.invalid\//);
    assert.equal(await adminPage.getByRole("button",{name:"Genehmigen"}).isDisabled(),true);
    await player.evaluate(async(video)=>{video.muted=true;await video.play();});
    await adminPage.waitForFunction(()=>document.querySelector("[data-bodyquest-admin-proof-video] video")?.currentTime>0);
    assert.ok(calls.some(([method,p])=>method==="GET"&&p.endsWith("/signed.webm")));
    assert.equal(await adminPage.getByRole("button",{name:"Genehmigen"}).isEnabled(),true);
    pending=false;
    await page.reload();
    await open();
    await input.setInputFiles(photo);
    await submit.click();
    await page.getByText("Nachweis eingereicht! Dein Foto wartet auf die Adminprüfung.",{exact:true}).waitFor();
    assert.match(pathFromUpload,/\.png$/);
    assert.equal(calls.some(([,p])=>p.endsWith("/submit_mission_proof")),true);
    await context.close();
    console.log(`Fixture ${mode}: preview-only, corrupt and audio-only blocked, retry, photo regression, admin gate and video; H.264 preview ${probe?"passed":"not available in this Chromium"}.`);
  }
} finally {
  await browser?.close();
  await rm(dir,{recursive:true,force:true});
}
