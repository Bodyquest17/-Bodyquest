import { readFileSync, realpathSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { arenaNewGymGuides } from "../lib/arenaGymWorkoutRoster.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const slugPattern=/^[a-z0-9][a-z0-9-]{0,95}$/;
const shaPattern=/^[0-9a-f]{64}$/;
const pilotStem="/arena-media/kniebeugen-technik-v1";
const fail=message=>{throw new Error(message);};
const hasText=(x,max)=>typeof x==="string"&&x.trim().length>0&&x.length<=max;
export function getArenaMediaInventory(groups) {
  const ids=new Map();
  for(const [surface,list] of Object.entries(groups))for(const item of list) {
    if(!slugPattern.test(item.slug)||!hasText(item.name,160))fail("Invalid inventory exercise");
    const previous=ids.get(item.slug);
    if(previous&&previous.name!==item.name)fail("Conflicting exercise definitions: "+item.slug);
    if(previous)previous.surfaces.push(surface);
    else ids.set(item.slug,{slug:item.slug,name:item.name,category:item.category,surfaces:[surface]});
  }
  return ids;
}

const starter=()=>{
  const text=readFileSync(resolve(root,"lib/arenaExercises.ts"),"utf8");
  const source=text.match(/export const starterExercises:[^=]*=\s*(\[[\s\S]*\]);/);
  if(!source)fail("Starter catalog structure changed; update the audited parser.");
  return JSON.parse(source[1]);
};
const rootInventory=()=>getArenaMediaInventory({general:arenaGuide,gymGuide:arenaNewGymGuides,starter:starter()});
const requireSha=(value,slug,label,seen)=>{
  if(!shaPattern.test(value)||seen.has(value))fail(slug+": missing or reused "+label+" hash");
  seen.add(value);
};
export function checkArenaMediaManifest(manifest, inventory) {
  if(!Array.isArray(manifest))fail("Invalid manifest");
  const slugs=new Set(),videoHashes=new Set(),posterHashes=new Set(),captionHashes=new Set();
  for(const c of manifest) {
    const slug=c?.slug;
    if(!inventory.has(slug)||slugs.has(slug))fail("Unknown or duplicated clip slug: "+slug);
    if(c.type!=="reviewed-ai-human"||!Number.isInteger(c.version)||c.version<1)fail(slug+": review/version missing");
    if(!hasText(c.name,160)||!hasText(c.notes,900))fail(slug+": visible label and technique notes required");
    slugs.add(slug);
    const stem=slug==="bodyweight-06"&&c.version===1?pilotStem:"/arena-media/"+slug+"-v"+c.version;
    if(c.src!==stem+".mp4"||c.poster!==stem+".webp")fail(slug+": assets must match the exact local variant and version");
    requireSha(c.videoSha256,slug,"video",videoHashes);
    requireSha(c.posterSha256,slug,"poster",posterHashes);
    if(!["silent","captioned"].includes(c.audio))fail(slug+": invalid audio declaration");
    if(c.audio==="captioned"&&!c.captions)fail(slug+": speech/audio requires captions");
    if(c.captions) {
      if(c.captions.src!==stem+".vtt"||!/^[a-z]{2}(?:-[A-Z]{2})?$/.test(c.captions.language)||!hasText(c.captions.label,70))fail(slug+": invalid local caption track");
      requireSha(c.captions.sha256,slug,"caption",captionHashes);
    }
  }
  const missing=[...inventory.values()].filter(item=>!slugs.has(item.slug)).sort((a,b)=>a.slug.localeCompare(b.slug,"en"));
  return {total:inventory.size,realistic:slugs.size,pending:missing.length,missing};
}
const mediaPath=(mediaRoot,src,limit,digest)=>{
  const candidate=realpathSync(resolve(mediaRoot,src.slice("/arena-media/".length)));
  if(!candidate.startsWith(mediaRoot+sep))fail(src+": escapes local asset directory");
  const stat=statSync(candidate);
  if(!stat.isFile()||stat.size<1||stat.size>limit)fail(src+": media size outside budget");
  const got=createHash("sha256").update(readFileSync(candidate)).digest("hex");
  if(got!==digest)fail(src+": checked file changed; review and re-hash");
  return candidate;
};
const probe=file=>JSON.parse(execFileSync("ffprobe",["-v","error","-show_entries","stream=codec_type,codec_name,width,height,pix_fmt:format=duration","-of","json",file],{encoding:"utf8",timeout:12000,maxBuffer:64000}));
const portrait=(s,width,height)=>s&&s.width>0&&s.height>s.width&&s.width<=width&&s.height<=height&&Math.abs(s.width/s.height-9/16)<=0.04;
export function checkArenaMediaAssets(manifest, mediaRootPath) {
  const mediaRoot=realpathSync(mediaRootPath);
  for(const c of manifest) {
    const video=probe(mediaPath(mediaRoot,c.src,2*1024*1024,c.videoSha256));
    const poster=probe(mediaPath(mediaRoot,c.poster,120*1024,c.posterSha256));
    const streams=video.streams.filter(x=>x.codec_type==="video"), duration=Number(video.format?.duration);
    if(streams.length!==1||!portrait(streams[0],720,1280)||streams[0].codec_name!=="h264"||streams[0].pix_fmt!=="yuv420p"||!Number.isFinite(duration)||duration<3||duration>30)fail(c.slug+": expected 3–30s portrait H.264/yuv420p");
    if(poster.streams.length!==1||!portrait(poster.streams[0],360,640)||poster.streams[0].codec_name!=="webp")fail(c.slug+": expected portrait WebP up to 360×640");
    const audio=video.streams.filter(x=>x.codec_type==="audio");
    if(audio.length!==(c.audio==="silent"?0:1)||audio.some(x=>x.codec_name!=="aac"))fail(c.slug+": audio differs from review");
    if(c.captions) {
      const file=mediaPath(mediaRoot,c.captions.src,48*1024,c.captions.sha256);
      const captions=readFileSync(file,"utf8");
      if(!/^WEBVTT(?:[ \t][^\r\n]*)?\r?\n/.test(captions)||!/\d{2}:\d{2}(?::\d{2})?\.\d{3}\s+-->\s+\d{2}:\d{2}(?::\d{2})?\.\d{3}/.test(captions))fail(c.slug+": caption file needs a WEBVTT header and timed cues");
    }
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const manifest=JSON.parse(readFileSync(resolve(root,"lib/arena-technique-media.json"),"utf8"));
  const result=checkArenaMediaManifest(manifest,rootInventory());
  checkArenaMediaAssets(manifest,resolve(root,"public/arena-media"));
  if(process.argv.includes("--queue"))console.log(JSON.stringify(result,null,2));
  else console.log("Reviewed realistic clips: "+result.realistic+"/"+result.total+"; unreviewed: "+result.pending);
}
