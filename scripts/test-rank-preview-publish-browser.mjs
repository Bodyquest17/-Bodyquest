import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3199";
if(!/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(origin))throw Error("Use a local isolated build.");
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
  for(const [mode,device] of [["desktop",{viewport:{width:1280,height:840}}],["mobile",{...devices["Pixel 7"],viewport:{width:320,height:780}}]]){
    const c=await browser.newContext({...device,reducedMotion:"reduce"}),external=[];
    try{
      await c.route("**/*",route=>{
        if(new URL(route.request().url()).origin===origin&&route.request().method()==="GET")return route.continue();
        external.push(route.request().url());return route.abort();
      });
      const p=await c.newPage();
      const pageUrl="/rangvorschau/index.html";
      await p.goto(origin+pageUrl);
      assert.equal(await p.locator('meta[name=robots]').getAttribute("content"),"noindex, nofollow");
      await p.getByRole("button",{name:"Immortal",exact:true}).click();
      await p.getByRole("status").getByText(/Level 76 · Immortal/).waitFor();
      await p.getByRole("spinbutton",{name:"Beispiel-XP"}).fill("504900");
      await p.getByRole("status").getByText(/Level 100 · Immortal/).waitFor();
      await p.getByRole("link",{name:"Zu den sieben Rangabzeichen"}).click();
      await p.getByRole("heading",{name:"Sieben Ränge, sieben Symbole"}).waitFor();
      assert.equal(await p.locator('meta[name=robots]').getAttribute("content"),"noindex, nofollow");
      assert.equal(await p.getByRole("listitem").count(),7);
      await p.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth>0));
      await p.getByRole("checkbox",{name:"Abzeichen in Graustufen ansehen"}).check();
      assert.equal(await p.locator(".art").first().evaluate(el=>getComputedStyle(el).filter),"grayscale(1)");
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      await p.getByRole("link",{name:"Zum Level-100-Simulator"}).click();
      await p.getByRole("status").getByText(/Level 1 · Recruit/).waitFor();
      assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
      assert.deepEqual(external,[]);
      console.log(mode+": both production paths, static assets, noindex, no tracking, no storage");
    }finally{await c.close();}
  }
}finally{await browser.close();}
