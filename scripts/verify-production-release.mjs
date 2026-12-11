import {randomUUID} from "node:crypto";
import {pathToFileURL} from "node:url";

const SITE="https://body-quest.de";
const SHA=/^[a-f0-9]{40}$/;
const PAGE_PATHS=["/login","/registrieren","/bestaetigt","/dashboard","/arena","/quests","/health","/profil","/mitteilungen","/fortschritt","/pro-tipps"];
export const requiredMarkers={
  "/arena":["arena-workout-templates","data-arena-guide-plans","data-bodyquest-plan-reset","data-bodyquest-plan-energy-forecast","data-bodyquest-exercise-energy-forecast","cardio-timer:"],
  "/health":["data-bodyquest-macro-overview","data-bodyquest-food-supplements","data-bodyquest-food-overview-compact","data-bodyquest-workout-estimates","data-bodyquest-daily-micro-balance","data-bodyquest-micro-per-100","Die bisherige Trefferliste bleibt","data-bodyquest-barcode-market-fallback"],
  "/quests":["data-bodyquest-week-multiple-sports","data-bodyquest-daily-quest-locale","data-bodyquest-history-locale"],
  "/mitteilungen":["data-bodyquest-inbox-locale","data-bodyquest-inbox-status-filter"],
};
const HTML_CAP=2*1024*1024, JS_CAP=4*1024*1024;

// Redirects are inspected, not followed: a redirect to a different project,
// an auth page, or a stale domain must not satisfy a production release check.
async function request(fetcher,path,method="GET") {
  return fetcher(new URL(path,SITE),{
    method,redirect:"manual",credentials:"omit",cache:"no-store",signal:AbortSignal.timeout(12000),
    headers:{"cache-control":"no-cache"},
  });
}
async function boundedBody(response,cap){
  if(Number(response.headers.get("content-length"))>cap){
    await response.body?.cancel();
    throw Error("Antwort zu groß");
  }
  if(!response.body)return "";
  const chunks=[], reader=response.body.getReader();
  let length=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      length+=value.byteLength;
      if(length>cap)throw Error("Antwort zu groß");
      chunks.push(value);
    }
    return Buffer.concat(chunks).toString("utf8");
  }finally{await reader.cancel();reader.releaseLock();}
}
async function expectText(fetcher,path,contentType,cap){
  const res=await request(fetcher,path);
  if(res.status!==200||!contentType.test(res.headers.get("content-type")??"")){
    await res.body?.cancel();
    throw Error(`HTTP ${res.status} oder unerwarteter Inhaltstyp`);
  }
  return boundedBody(res,cap);
}
const htmlType=/^text\/html(?:;|$)/i;
const jsType=/^(?:text|application)\/(?:java|ecma)script(?:;|$)/i;
const jsonType=/^application\/(?:[a-z]+\+)?json(?:;|$)/i;

function pageAssets(html,page){
  const name=page.slice(1);
  // Start with the route-specific script, then consider only bounded,
  // same-site static chunks declared by this exact HTML document.
  const path=new RegExp("^/_next/static/chunks/app/(?:[(](?:auth|member)[)]/)?"+name+"/page-[a-f0-9]+[.]js$");
  const valid=value=>/^[/]_next[/]static[/]chunks[/][a-zA-Z0-9._()/~-]+[.]js$/.test(value)&&value.split("/").slice(1).every(p=>p&&p!=="."&&p!=="..");
  const scripts=[...new Set([...html.matchAll(/<script\b[^>]*\ssrc="([^"]+)"[^>]*>/gi)].map(match=>match[1]))].filter(valid);
  const primary=scripts.find(value=>path.test(value));
  if(!primary)throw Error("Seitenspezifisches Bundle fehlt");
  if(scripts.length>24)throw Error("Zu viele statische Bundles");
  return [primary,...scripts.filter(value=>value!==primary)];
}

export async function verifyProduction(expected,{fetcher=globalThis.fetch,nonce=randomUUID}={}){
  if(typeof expected!=="string"||!SHA.test(expected))throw Error("Erwartete Revision als 40-stellige Git-SHA angeben.");
  const found=[];
  const scriptBodies=new Map();
  async function script(path){
    if(!scriptBodies.has(path))scriptBodies.set(path,expectText(fetcher,path,jsType,JS_CAP));
    return scriptBodies.get(path);
  }
  const bust=()=>new URLSearchParams({"release-check":String(nonce())}).toString();
  async function check(name,run){
    try{const detail=await run();found.push({name,pass:true,...(detail?{detail}:{})});return true;}
    catch(error){found.push({name,pass:false,detail:error.message});return false;}
  }
  async function revision(){
    const body=await expectText(fetcher,`/api/release?${bust()}`,jsonType,16384);
    const data=JSON.parse(body);
    if(data?.app!=="BodyQuest"||data?.environment!=="production"||data?.revision!==expected){
      const actual=typeof data?.revision==="string"&&SHA.test(data.revision)?data.revision:"unbekannt";
      throw Error(`Nicht die erwartete BodyQuest-Produktion (${actual})`);
    }
    return data.revision;
  }

  if(!await check("Revision vor der Prüfung",revision))return found;
  for(const page of PAGE_PATHS){
    await check(page,async()=>{
      const html=await expectText(fetcher,`${page}?${bust()}`,htmlType,HTML_CAP);
      const [bundle,...rest]=pageAssets(html,page);
      const primary=await script(bundle);
      if(!primary.trim())throw Error("Seitenspezifisches Bundle ist leer");
      if(requiredMarkers[page]){
        const missing=new Set(requiredMarkers[page]);
        for(const entry of [bundle,...rest]){
          const js=await script(entry);
          for(const marker of missing)if(js.includes(marker))missing.delete(marker);
          if(!missing.size)break;
        }
        if(missing.size)throw Error(`Bundle-Merkmale fehlen: ${[...missing].join(", ")}`);
      }
      return bundle;
    });
  }
  await check("Echter Referenzclip",async()=>{
    const res=await request(fetcher,"/arena-media/kniebeuge-eigengewicht-technik-v2.mp4","HEAD");
    if(res.status!==200||!/^video\/mp4(?:;|$)/i.test(res.headers.get("content-type")??"")||
       !(Number(res.headers.get("content-length"))>0))throw Error("MP4-Header fehlen oder Clip nicht erreichbar");
    return "MP4-Header erreichbar; keine Prüfung der Ausführung oder Gesamtzahl";
  });
  await check("Revision nach der Prüfung",revision);
  return found;
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  try{
    const [sha,...extra]=process.argv.slice(2);
    if(extra.length)throw Error("Aufruf: node scripts/verify-production-release.mjs <40-stellige Git-SHA>");
    const results=await verifyProduction(sha);
    for(const {name,pass,detail} of results)console.log(`${pass?"OK":"FEHLER"} ${name}${detail?`: ${detail}`:""}`);
    if(results.some(item=>!item.pass))process.exitCode=1;
  }catch(error){console.error(error.message);process.exitCode=1;}
}
