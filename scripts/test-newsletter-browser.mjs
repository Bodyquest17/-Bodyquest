import {strict as assert} from "node:assert";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3041";
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  const context=await browser.newContext(devices["Pixel 7"]);
  const page=await context.newPage();
  await page.goto(origin+"/newsletter");
  await page.getByText("Die Anmeldung ist noch nicht verfügbar.",{exact:false}).waitFor();
  assert.equal(await page.getByRole("textbox",{name:"E-Mail-Adresse"}).count(),0);
  assert.deepEqual(await(await context.request.get(origin+"/api/newsletter")).json(),{enabled:false});
  assert.equal((await context.request.post(origin+"/api/newsletter",{data:{action:"subscribe",email:"fixture@example.test",consent:true}})).status(),503);

  const submissions=[];
  await context.route(origin+"/api/newsletter",async route=>{
    const req=route.request();
    if(req.method()==="GET")return route.fulfill({json:{enabled:true}});
    submissions.push(req.postDataJSON());
    const action=submissions.at(-1).action;
    const result=action==="confirm"?"CONFIRMED":action==="unsubscribe"?"UNSUBSCRIBED_IF_FOUND":"PENDING_IF_ELIGIBLE";
    return route.fulfill({json:{result}});
  });
  await page.reload();
  await page.getByRole("textbox",{name:"E-Mail-Adresse"}).fill("fixture@example.test");
  await page.getByRole("button",{name:"Bestätigung anfordern"}).click();
  assert.equal(submissions.length,0,"unchecked consent must block submission");
  await page.getByRole("checkbox").check();
  await page.getByRole("button",{name:"Bestätigung anfordern"}).click();
  await page.getByRole("status").filter({hasText:"prüfe dein Postfach"}).waitFor();
  assert.deepEqual(submissions[0],{action:"subscribe",email:"fixture@example.test",consent:true});
  const token="a".repeat(43);
  await page.goto(origin+"/newsletter#confirm="+token);
  await page.reload();
  await page.getByRole("button",{name:"Anmeldung bestätigen"}).waitFor();
  assert.equal(new URL(page.url()).hash,"");
  assert.equal(submissions.length,1,"when a confirmation link opens, do not auto-submit");
  await page.getByRole("button",{name:"Anmeldung bestätigen"}).click();
  await page.getByRole("status").filter({hasText:"ist bestätigt"}).waitFor();
  assert.deepEqual(submissions[1],{action:"confirm",token});
  await page.goto(origin+"/newsletter#unsubscribe="+token);
  await page.reload();
  await page.getByRole("button",{name:"Newsletter abmelden"}).click();
  await page.getByRole("status").filter({hasText:"ist sie jetzt abgemeldet"}).waitFor();
  assert.deepEqual(submissions[2],{action:"unsubscribe",token});
  await context.close();
  console.log("Newsletter: production route disabled; mocked consent, explicit confirmation and anonymous unsubscribe passed.");
}finally{await browser.close();}
