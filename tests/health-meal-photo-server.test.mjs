import test from "node:test";
import assert from "node:assert/strict";
import { cleanMealPhotoJpeg, createHealthMealPhotoGateway, MEAL_PHOTO_MAX_BYTES } from "../lib/healthMealPhotoServer.mjs";

// Synthetic 16-by-10 orange JPEG. No identifying content.
const jpeg = Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAKABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwCeiiivlT64/9k=","base64");
const uri = "https://bodyquest.example/api/health/meal-photo";
const secrets = {
  BODYQUEST_HEALTH_MEAL_PHOTO: "1",
  BODYQUEST_HEALTH_OPENAI_KEY: "synthetic-openai-key",
  BODYQUEST_HEALTH_OPENAI_MODEL: "synthetic-model",
  NEXT_PUBLIC_SUPABASE_URL: "https://bq-fixture.invalid",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "synthetic-anon-key",
};
const headers = { origin: "https://bodyquest.example", authorization: "Bearer mock.session.token", "content-type": "image/jpeg", "x-bodyquest-photo-consent": "1" };
function request({ body=jpeg, overrides={}, remove=[] }={}) {
  const values = new Headers({...headers,...overrides});
  for (const name of remove) values.delete(name);
  return new Request(uri,{method:"POST",headers:values,body,...(body instanceof ReadableStream ? {duplex:"half"} : {})});
}
function reply(ingredients,other={}) {
  return Response.json({status:"completed",output:[{ type:"message",role:"assistant",status:"completed",
    content:[{ type:"output_text",text:JSON.stringify({ingredients,...other}) }],
  }]});
}
function setup({env=secrets, provider, auth, now}={}) {
  const providerCalls = [], authCalls = [];
  const gateway = createHealthMealPhotoGateway({
    env: () => env,
    authenticate: async token => { authCalls.push(token); return auth ? auth(token) : "fixture-user"; },
    providerFetch: async (target,init) => {
      providerCalls.push({target,init});
      if (provider) return provider(target,init);
      return reply([{name:"Räucherlachs",grams:65},{name:"Toast",grams:100}]);
    },
    now,
  });
  return { gateway,providerCalls,authCalls };
}
function withPrivateExif() {
  const secret = Buffer.from("Exif\x00\x00DO-NOT-SEND-GPS");
  const marker = Buffer.from([255,225,0,secret.length+2]);
  return Buffer.concat([jpeg.subarray(0,2),marker,secret,jpeg.subarray(2)]);
}

test("disables GET and POST without exact opt-in and complete credentials",async () => {
  for (const env of [{}, {...secrets,BODYQUEST_HEALTH_MEAL_PHOTO:"0"}, {...secrets,BODYQUEST_HEALTH_OPENAI_KEY:""}]) {
    const {gateway,authCalls,providerCalls}=setup({env});
    const status=gateway.GET();
    assert.deepEqual(await status.json(),{enabled:false});
    assert.match(status.headers.get("cache-control"),/no-store/);
    assert.equal((await gateway.POST(request())).status,503);
    assert.equal(authCalls.length,0);
    assert.equal(providerCalls.length,0);
  }
  assert.deepEqual(await setup().gateway.GET().json(),{enabled:true});
});

test("requires bearer, authenticated member, same origin and explicit consent",async () => {
  for (const [req,status] of [
    [request({remove:["authorization"]}),401],
    [request({overrides:{origin:"https://other.invalid"}}),403],
    [request({remove:["x-bodyquest-photo-consent"]}),403],
    [request({overrides:{"content-type":"image/png"}}),415],
  ]) {
    const {gateway,authCalls,providerCalls}=setup();
    assert.equal((await gateway.POST(req)).status,status);
    assert.equal(authCalls.length,0);
    assert.equal(providerCalls.length,0);
  }
  const {gateway,authCalls,providerCalls}=setup({auth:async () => null});
  assert.equal((await gateway.POST(request())).status,401);
  assert.deepEqual(authCalls,["mock.session.token"]);
  assert.equal(providerCalls.length,0);
});

test("strict JPEG boundaries, rejection of oversized dimensions and EXIF stripping",async () => {
  assert.ok(cleanMealPhotoJpeg(jpeg));
  assert.deepEqual(cleanMealPhotoJpeg(jpeg),cleanMealPhotoJpeg(withPrivateExif()));
  const huge=Buffer.from(jpeg);
  const marker=huge.indexOf(Buffer.from([255,192]));
  assert.ok(marker>0);
  huge.writeUInt16BE(1601,marker+7);
  for (const bytes of [huge, jpeg.subarray(0,-2),Buffer.concat([jpeg,Buffer.from("after-end")]),Buffer.from("fake jpeg")]) {
    assert.equal(cleanMealPhotoJpeg(bytes),null);
    const {gateway,providerCalls}=setup();
    assert.equal((await gateway.POST(request({body:bytes}))).status,422);
    assert.equal(providerCalls.length,0);
  }
});

test("rejects oversized declared or actually streamed bodies before contacting provider",async () => {
  const {gateway,providerCalls}=setup();
  const stream=new ReadableStream({start(controller) {
    controller.enqueue(new Uint8Array(MEAL_PHOTO_MAX_BYTES));
    controller.enqueue(new Uint8Array(1));
    controller.close();
  }});
  assert.equal((await gateway.POST(request({overrides:{"content-length":String(MEAL_PHOTO_MAX_BYTES+1)}}))).status,413);
  assert.equal((await gateway.POST(request({body:stream}))).status,413);
  assert.equal(providerCalls.length,0);
});

test("forwards the JPEG only, without metadata, account ID, or session token",async () => {
  const {gateway,providerCalls}=setup();
  const result=await gateway.POST(request({body:withPrivateExif()}));
  assert.equal(result.status,200);
  assert.match(result.headers.get("cache-control"),/no-store/);
  const body=await result.json();
  assert.deepEqual(body.ingredients,[{name:"Räucherlachs",grams:65},{name:"Toast",grams:100}]);
  assert.match(body.notes,/Grobe Schätzung/);
  const call=providerCalls[0];
  assert.equal(call.target,"https://api.openai.com/v1/responses");
  assert.equal(call.init.headers.authorization,"Bearer synthetic-openai-key");
  assert.equal(call.init.redirect,"error");
  assert.doesNotMatch(call.init.body,/fixture-user|mock.session.token/);
  const payload=JSON.parse(call.init.body);
  assert.equal(payload.store,false);
  assert.equal(payload.text.format.strict,true);
  const clean=Buffer.from(payload.input[0].content[0].image_url.split(",")[1],"base64");
  assert.deepEqual(clean,cleanMealPhotoJpeg(jpeg));
  assert.equal(clean.includes(Buffer.from("DO-NOT-SEND")),false);
});

test("an uncertain photo has no ingredients; invalid provider responses fail closed",async () => {
  const empty=setup({provider:()=>reply([])});
  const outcome=await empty.gateway.POST(request());
  assert.deepEqual((await outcome.json()).ingredients,[]);
  for (const provider of [
    ()=>reply([{name:"Toast",grams:0}]),
    ()=>reply([{name:"Toast",grams:4001}]),
    ()=>reply([{name:"Toast",grams:"200"}]),
    ()=>reply([{name:"<script>",grams:20}]),
    ()=>reply([{name:"Toast",grams:20},{name:"TOAST",grams:40}]),
    ()=>reply([], {notes:"untrusted notes"}),
    ()=>new Response("{", {status:200}),
    ()=>new Response("provider secret", {status:500}),
    ()=>{throw Error("provider secret");},
  ]) {
    const {gateway}=setup({provider});
    const result=await gateway.POST(request());
    assert.equal(result.status,502);
    assert.doesNotMatch(await result.text(),/secret/);
  }
});

test("limits the number of paid provider calls per member on a warm instance",async () => {
  let time=0;
  const {gateway,providerCalls}=setup({now:()=>time});
  for (let i=0;i<6;i++) assert.equal((await gateway.POST(request())).status,200);
  assert.equal((await gateway.POST(request())).status,429);
  assert.equal(providerCalls.length,6);
  time=3600001;
  assert.equal((await gateway.POST(request())).status,200);
});
