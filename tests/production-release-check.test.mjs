import {test} from "node:test";
import assert from "node:assert/strict";
import {verifyProduction,requiredMarkers} from "../scripts/verify-production-release.mjs";

const sha="102118882f67d257f91546bdd72613c1b135c88f";
const other="a".repeat(40);
const text=(body,type,status=200)=>new Response(body,{status,headers:{"content-type":type}});
const js=path=>`/_next/static/chunks/app/(member)${path}/page-abcd1234.js`;

function fixture({initial=sha,end=sha,overrides={}}={}){
  const calls=[];
  let versions=0;
  let entropy=0;
  const fetcher=async(url,options)=>{
    const {pathname,origin,searchParams}=url;
    assert.equal(origin,"https://body-quest.de");
    assert.equal(options.redirect,"manual");
    assert.equal(options.credentials,"omit");
    calls.push({path:pathname,method:options.method,nonce:searchParams.get("release-check")});
    if(overrides[pathname])return overrides[pathname]();
    if(pathname==="/api/release"){
      return text(JSON.stringify({app:"BodyQuest",environment:"production",revision:versions++ ? end : initial}),"application/json");
    }
    if(pathname.endsWith(".mp4"))return new Response(null,{headers:{"content-type":"video/mp4","content-length":"123"}});
    for(const [route,markers] of Object.entries(requiredMarkers)){
      if(pathname===js(route))return text(markers.join(" "),"application/javascript");
    }
    if(pathname.endsWith(".js"))return text("/* route-specific bundle */","application/javascript");
    return text(`<script src="${js(pathname)}"></script>`,"text/html");
  };
  return {calls,run:expected=>verifyProduction(expected,{fetcher,nonce:()=>`fixture-${++entropy}`})};
}

test("production smoke requests only public pages, the pinned bundles, and a clip HEAD",async()=>{
  const {calls,run}=fixture();
  const results=await run(sha);
  assert.equal(results.length,14);
  assert.equal(results.every(row=>row.pass),true);
  assert.equal(calls.filter(row=>row.method==="GET").length,24);
  assert.deepEqual(calls.filter(row=>row.method==="HEAD").map(row=>row.path),["/arena-media/kniebeuge-eigengewicht-technik-v2.mp4"]);
  assert.notEqual(calls[0].nonce,calls.at(-1).nonce);
});
test("wrong revision and malformed expected revisions stop before requesting pages",async()=>{
  const {calls,run}=fixture({initial:other});
  const result=await run(sha);
  assert.equal(result.length,1);
  assert.equal(result[0].pass,false);
  assert.equal(calls.length,1);
  await assert.rejects(run("main"),/40-stellige/);
  assert.equal(calls.length,1);
});
test("redirects, generic shells, and stale assets cannot pass as a healthy release",async()=>{
  const {calls,run}=fixture({overrides:{
    "/arena":()=>new Response(null,{status:302,headers:{location:"https://other.invalid/arena"}}),
    "/profil":()=>text('<script src="/_next/static/chunks/app/(member)/health/page-abcd1234.js"></script>',"text/html"),
    [js("/health")]:()=>text("some other content","application/javascript"),
  }});
  const result=await run(sha);
  assert.deepEqual(result.filter(row=>!row.pass).map(row=>row.name),["/arena","/health","/profil"]);
  assert.equal(calls.some(row=>row.path===js("/arena")),false);
});
test("release changes during smoke and mislabeled clip responses are recorded",async()=>{
  const {run}=fixture({end:other,overrides:{"/arena-media/kniebeuge-eigengewicht-technik-v2.mp4":()=>new Response(null,{headers:{"content-type":"text/html"}})}});
  const result=await run(sha);
  assert.deepEqual(result.filter(row=>!row.pass).map(row=>row.name),["Echter Referenzclip","Revision nach der Prüfung"]);
});
test("the checker rejects oversized responses rather than reading arbitrary documents",async()=>{
  const {run}=fixture({overrides:{"/health":()=>new Response("x",{headers:{"content-type":"text/html","content-length":"9999999"}})}});
  const result=await run(sha);
  assert.match(result.find(row=>row.name==="/health").detail,/zu groß/);
});


test("recognizes shared bundles declared on the exact route but never fetches other origins or path escapes",async()=>{
  const marker=requiredMarkers["/arena"].at(-1);
  const shared="/_next/static/chunks/1234-abcd1234.js";
  const {calls,run}=fixture({overrides:{
    "/arena":()=>text('<script src="'+js("/arena")+'"></script><script src="'+shared+'"></script><script src="https://elsewhere.invalid/malicious.js"></script><script src="/_next/static/chunks/../../../escape.js"></script>',"text/html"),
    [js("/arena")]:()=>text(requiredMarkers["/arena"].slice(0,-1).join(" "),"application/javascript"),
    [shared]:()=>text(marker,"application/javascript"),
  }});
  const result=await run(sha);
  assert.equal(result.every(row=>row.pass),true);
  assert.equal(calls.filter(row=>row.path===shared).length,1);
  assert.equal(calls.some(row=>row.path.endsWith("/escape.js")),false);
});

test("an HTML entry point cannot pass when its declared script is missing or empty",async()=>{
  const {run}=fixture({overrides:{
    [js("/login")]:()=>text("not found","text/html",404),
    [js("/profil")]:()=>text("","application/javascript"),
  }});
  const result=await run(sha);
  assert.match(result.find(row=>row.name==="/login").detail,/HTTP 404/);
  assert.match(result.find(row=>row.name==="/profil").detail,/Bundle ist leer/);
});
