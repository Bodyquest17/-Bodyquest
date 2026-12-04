import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import ts from "typescript";

function asModule(path, resolve = {}) {
  const { outputText } = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
  });
  const code = outputText.replace(/from "(\.\/.+?)"/g, (original, path) => resolve[path] ? `from "${resolve[path]}"` : original);
  return "data:text/javascript;base64," + Buffer.from(code).toString("base64");
}

const standards = asModule("../lib/health-coach.ts");
const { HEALTH_TOPICS, HEALTH_SOURCE_DOMAINS, healthGuide, readGroundedAnswer, readHealthCoachAnswer } = await import(standards);
const { createHealthResearchGateway } = await import(asModule("../lib/healthResearchServer.ts", { "./health-coach": standards }));
const fixedPreview = {
  VERCEL_ENV: "preview",
  VERCEL_TARGET_ENV: "preview",
  BODYQUEST_HEALTH_RESEARCH_PREVIEW: "1",
  NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH: "1",
  BODYQUEST_HEALTH_OPENAI_KEY: "fixture-provider-credential",
  BODYQUEST_HEALTH_OPENAI_MODEL: "fixture-search-model",
};
const appToken = "fixture.local.only";
const entry = { topic:"sleep", consent:true };
const fact = "Ein regelmäßiger Schlafrhythmus kann im Alltag helfen.";
const official = "https://www.gesundheitsinformation.de/was-tun-bei-schlafproblemen.html";
const annotation = { type:"url_citation", start_index:0, end_index:fact.length, url:official, title:"IQWiG zum Schlaf" };
const fixture = (citation = annotation) => ({
  status:"completed", output:[
    {type:"web_search_call",status:"completed"},
    {type:"message",role:"assistant",status:"completed",content:[{type:"output_text",text:fact,annotations:[citation]}]},
  ],
});
const request = (body = entry, token = appToken, type = "application/json") => new Request("https://bodyquest-preview.example/api/health/coach",{
  method:"POST",
  headers:{ ...(token ? { Authorization:"Bearer " + token } : {}), "Content-Type":type },
  body:typeof body === "string" ? body : JSON.stringify(body),
});

function setup(overrides = {}, { provider, authenticate, now } = {}) {
  const env = {...fixedPreview,...overrides};
  const calls = { auth:[], provider:[] };
  const handlers = createHealthResearchGateway({
    env:()=>env, now,
    authenticate:async token => {
      calls.auth.push(token);
      return authenticate ? authenticate(token) : token === appToken;
    },
    providerFetch:async (url, options) => {
      calls.provider.push({ url, options });
      return provider ? provider(url, options) : Response.json(fixture());
    },
  });
  return { env, calls, handlers };
}

test("production, arbitrary targets, local development and disabled settings never touch auth or provider", async () => {
  for (const overrides of [
    { VERCEL_ENV:"production" }, { VERCEL_TARGET_ENV:"production" }, { VERCEL_TARGET_ENV:"staging" },
    { VERCEL_ENV:"development" }, { VERCEL_ENV:undefined },
    { BODYQUEST_HEALTH_RESEARCH_PREVIEW:undefined }, { NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH:undefined },
  ]) {
    const {calls,handlers} = setup(overrides);
    assert.equal(handlers.GET().status,404);
    assert.equal((await handlers.POST(request())).status,404);
    assert.deepEqual(calls,{auth:[],provider:[]});
  }
});

test("preview availability has no data and does not consult the provider", async () => {
  const {calls,handlers} = setup();
  const response = handlers.GET();
  assert.equal(response.status,204);
  assert.match(response.headers.get("cache-control"),/no-store/);
  assert.equal(await response.text(),"");
  assert.deepEqual(calls,{auth:[],provider:[]});
});

test("only fixed topics and a deliberate boolean consent are allowed, with no additional keys", async () => {
  const {calls,handlers} = setup();
  for (const invalid of [
    {topic:"sleep"}, {topic:"sleep",consent:false}, {topic:"sleep",consent:"true"},
    {topic:"my private medical concern",consent:true}, {topic:["sleep"],consent:true},
    {topic:"sleep",consent:true,diary:"private"}, {topic:"sleep",consent:true,question:"private"},
    {topic:"sleep",consent:true,user_id:"private"}, {topic:"toString",consent:true},
    {topic:"sleep",consent:true, "__proto__": null, ["__proto__"]:{profile:"private"}},
    ["sleep",true], null, "unparseable",
  ]) assert.equal((await handlers.POST(request(invalid))).status,400);
  assert.equal((await handlers.POST(request(entry,appToken,"text/plain"))).status,415);
  assert.equal((await handlers.POST(request({ ...entry, private:"🚀".repeat(140) }))).status,413);
  assert.deepEqual(calls,{auth:[],provider:[]});
});

test("valid consent without a valid Supabase token does not query any provider", async () => {
  const {calls,handlers} = setup();
  assert.equal((await handlers.POST(request(entry,""))).status,401);
  assert.equal((await handlers.POST(request(entry,"fixture.invalid.token"))).status,401);
  assert.deepEqual(calls,{auth:["fixture.invalid.token"],provider:[]});
  const outage = setup({}, { authenticate:()=>{ throw new Error("backend failed"); } });
  assert.equal((await outage.handlers.POST(request())).status,401);
  assert.equal(outage.calls.provider.length,0);
});

test("consented search sends exactly one fixed topic prompt with provider credentials and never the user auth", async () => {
  const {calls,handlers} = setup();
  const response = await handlers.POST(request());
  assert.equal(response.status,200);
  assert.match(response.headers.get("cache-control"),/no-store/);
  assert.deepEqual(await response.json(),{
    mode:"web",answer:fact+" 〔1〕",sources:[{url:official,title:"IQWiG zum Schlaf"}],
  });
  assert.deepEqual(calls.auth,[appToken]);
  assert.equal(calls.provider.length,1);
  const {url,options} = calls.provider[0];
  const body = JSON.parse(options.body);
  assert.equal(url,"https://api.openai.com/v1/responses");
  assert.equal(options.headers.Authorization,"Bearer "+fixedPreview.BODYQUEST_HEALTH_OPENAI_KEY);
  assert.equal(options.redirect,"error");
  assert.equal(options.credentials,"omit");
  assert.equal(body.input,HEALTH_TOPICS.sleep.prompt);
  assert.equal(body.model,fixedPreview.BODYQUEST_HEALTH_OPENAI_MODEL);
  assert.equal(body.store,false);
  assert.deepEqual(body.tools[0].filters.allowed_domains,HEALTH_SOURCE_DOMAINS);
  assert.deepEqual(Object.keys(body).sort(),[
    "input","instructions","max_output_tokens","max_tool_calls","model","store","tool_choice","tools",
  ].sort());
  assert.doesNotMatch(JSON.stringify({url,options}),/fixture\.local\.only|consent|diary|profile/i);
});

test("preview without valid provider configuration or a safe response uses the guide", async () => {
  for (const overrides of [
    { BODYQUEST_HEALTH_OPENAI_KEY:"" }, { BODYQUEST_HEALTH_OPENAI_MODEL:undefined },
    { BODYQUEST_HEALTH_OPENAI_MODEL:"https://other.invalid" }, { BODYQUEST_HEALTH_OPENAI_KEY:"bad token" },
  ]) {
    const {calls,handlers} = setup(overrides);
    assert.deepEqual(await (await handlers.POST(request())).json(),healthGuide("sleep"));
    assert.deepEqual(calls.auth,[appToken]);
    assert.deepEqual(calls.provider,[]);
  }
  for (const provider of [
    () => new Response(null,{status:503}),
    () => { throw new Error("timeout"); },
    () => new Response("x".repeat(256*1024+1)),
    () => Response.json(fixture({ ...annotation, url:"https://www.who.int.other.invalid/page" })),
    () => Response.json({status:"completed",output:[]}),
  ]) {
    const {calls,handlers} = setup({}, {provider});
    assert.deepEqual(await (await handlers.POST(request())).json(),healthGuide("sleep"));
    assert.equal(calls.provider.length,1);
  }
});

test("checks HTTPS, exact official publisher hosts, trusted offsets, citations per block and safe size", () => {
  for (const url of [
    "http://www.who.int/page","https://www.who.int.other.invalid/page","https://who.int@bad.invalid/",
    "https://other@who.int/path","https://who.int:8000/page","https://sub.who.int/path",
    "javascript:alert(1)","//who.int",
  ]) assert.equal(readGroundedAnswer(fixture({ ...annotation,url })),null);
  for (const part of [
    {start_index:-1},{start_index:fact.length},{end_index:fact.length+1},{end_index:"12"},{type:"unknown"},
  ]) assert.equal(readGroundedAnswer(fixture({ ...annotation,...part })),null);
  const missing = fixture();
  missing.output[1].content.push({type:"output_text",text:"Unbelegte Aussage.",annotations:[]});
  assert.equal(readGroundedAnswer(missing),null);
  const interrupted = fixture();
  interrupted.output[0].status = "failed";
  assert.equal(readGroundedAnswer(interrupted),null);
  const injection = fixture();
  injection.output[1].content[0].text = "Unbelegte Quelle 〔1〕.";
  assert.equal(readGroundedAnswer(injection),null);
  const valid = fixture({ ...annotation, url:official+"?tracking=abc#who", title:null });
  assert.deepEqual(readGroundedAnswer(valid).sources,[{url:official,title:"www.gesundheitsinformation.de"}]);
  assert.equal(readHealthCoachAnswer({mode:"web",answer:fact+" 〔2〕",sources:[annotation]}),null);
  assert.equal(readHealthCoachAnswer({mode:"web",answer:fact+" 〔1〕",sources:[{title:"bad",url:"javascript:alert(1)"}]}),null);
});

test("shared fixed-topic cache coalesces requests but rechecks auth, consent and preview each time", async () => {
  let time=0;
  const {env,calls,handlers}=setup({}, {now:()=>time});
  const [first,second] = await Promise.all([handlers.POST(request()),handlers.POST(request())]);
  assert.deepEqual(await first.json(),await second.json());
  assert.equal(calls.auth.length,2);
  assert.equal(calls.provider.length,1);
  assert.equal((await handlers.POST(request({topic:"sleep",consent:false}))).status,400);
  assert.equal((await handlers.POST(request(entry,"fixture.invalid.token"))).status,401);
  env.VERCEL_ENV="production";
  assert.equal((await handlers.POST(request())).status,404);
  assert.equal(calls.provider.length,1);
  env.VERCEL_ENV="preview";
  time=6*60*60*1000+1;
  await handlers.POST(request());
  assert.equal(calls.provider.length,2);
});
