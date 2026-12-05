import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const url=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3977";
const body=(await (await fetch(url+"/pro-tipps")).text());
assert.doesNotMatch(body,/Ein leichter Start|Mimouns Geheimtipps|zwei Scoops/);
for (const token of ["","fixture-revoked","fixture-anonymous","fixture-member"]) {
 const response=await fetch(url+"/api/pro-tipps",{headers:token?{Authorization:"Bearer "+token}:{}});
 assert.match(response.headers.get("cache-control"),/no-store/);
 assert.equal(response.status,token==="fixture-member"?200:401);
 assert.equal((await response.text()).includes("zwei Scoops"),token==="fixture-member");
}
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
 for(const [name,opts] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
  const guest=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
  const p=await guest.newPage();
  await p.goto(url+"/");
  await p.getByRole("link",{name:"Anmelden",exact:true}).waitFor();
  assert.equal(await p.getByRole("link",{name:/Geheimtipps/i}).count(),0);
  await p.goto(url+"/pro-tipps");
  await p.getByText("Dieser Bereich ist nur für angemeldete Mitglieder.").waitFor();
  assert.equal(await p.getByRole("heading",{name:"Mimouns Geheimtipps"}).count(),0);
  await p.getByRole("link",{name:"Anmelden",exact:true}).click();
  await p.waitForURL(url+"/login?weiter=tipps");
  await p.locator('input[name="email"]').fill("fixture@bodyquest.invalid");
  await p.locator('input[name="password"]').fill("fixture_password");
  await p.getByRole("button",{name:"Anmelden",exact:true}).click();
  await p.waitForURL(url+"/pro-tipps");
  await p.getByRole("heading",{name:"Mimouns Geheimtipps"}).waitFor();
  assert.equal(await p.getByRole("link",{name:"Zurück zur Ernährung"}).getAttribute("href"),"/health#health-food");
  await guest.close();
  const member=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
  await member.addInitScript(()=>localStorage.setItem("sb-127-auth-token",JSON.stringify({
    access_token:"fixture-member",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,
    user:{id:"11111111-0000-0000-0000-000000000001",aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"}
  })));
  const m=await member.newPage();
  await m.goto(url+"/pro-tipps");
  await m.getByRole("heading",{name:"Mimouns Geheimtipps"}).waitFor();
  await m.getByRole("heading",{name:"Ein leichter Start"}).waitFor();
  assert.equal(await m.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
  await member.close();
  const other=await browser.newContext({...opts,locale:"de-DE",reducedMotion:"reduce"});
  const login=await other.newPage();
  const external="https://outside-fixture.invalid/";
  let requestedOutside=false;
  await other.route(external+"**",route=>{requestedOutside=true;return route.abort();});
  await login.goto(url+"/login?weiter="+encodeURIComponent(external));
  await login.locator('input[name="email"]').fill("fixture@bodyquest.invalid");
  await login.locator('input[name="password"]').fill("fixture_password");
  await login.getByRole("button",{name:"Anmelden",exact:true}).click();
  await login.waitForURL(u=>u.origin===url&&u.pathname!=="/login");
  assert.notEqual(new URL(login.url()).pathname,"/pro-tipps");
  assert.equal(requestedOutside,false);
  await other.close();
  console.log(name+": landing link hidden, direct URL gated, verified member content and fixed login/return paths");
 }
} finally { await browser.close(); }
