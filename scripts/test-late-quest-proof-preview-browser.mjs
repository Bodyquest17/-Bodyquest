import assert from "node:assert/strict";
const {chromium,devices}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3198";
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try{
 for(const [name,opts] of [["desktop",{viewport:{width:1280,height:850}}],["320px touch",{...devices["Pixel 7"],viewport:{width:320,height:680}}]]){
  const c=await browser.newContext({...opts,locale:"de-DE"}), outbound=[];
  try{
   await c.route("**/*",route=>{
    const req=route.request();
    if(new URL(req.url()).origin!==origin||req.method()!=="GET"){outbound.push(req.url());return route.abort();}
    return route.continue();
   });
   const p=await c.newPage();p.setDefaultTimeout(9000);
   await p.goto(origin);
   const actor=p.getByLabel("Testansicht");
   const date=p.getByLabel("Quest-Tag",{exact:true});
   const card=(title)=>p.locator("article").filter({has:p.getByRole("heading",{name:title,exact:true})});
   const prev=p.getByRole("button",{name:"Vorheriger Tag"});
   const next=p.getByRole("button",{name:"Nächster Tag"});
   assert.equal(await date.inputValue(),"2026-12-06");
   assert.equal(await next.isEnabled(),false);
   await prev.press("Enter");
   assert.equal(await date.inputValue(),"2026-12-05");
   await prev.click();
   await p.getByText("Für diesen Tag ist keine eigene Quest hinterlegt.").waitFor();
   await date.fill("2026-11-30");
   await card("Regeneration einplanen").waitFor();
   await date.fill("2026-12-08");
   await p.getByRole("status").getByText("Wähle einen vergangenen Quest-Tag.").waitFor();
   assert.equal(await date.inputValue(),"2026-11-30");
   await date.fill("2026-12-06");
   const first=card("20 Minuten zügig gehen");
   assert.equal(await card("Mobility-Routine").getByRole("button").count(),0);
   await first.getByRole("button",{name:"Nachweis nachreichen"}).click();
   assert.equal(await p.evaluate(()=>document.activeElement?.id),"proof-title");
   await p.getByRole("button",{name:"Zur Prüfung einreichen"}).click();
   await p.getByRole("status").getByText(/Wähle einen Beispielnachweis/).waitFor();
   await p.getByLabel("Beispielnachweis",{exact:true}).selectOption("fixture-photo");
   await p.getByRole("checkbox").check();
   await p.getByRole("button",{name:"Zur Prüfung einreichen"}).click();
   await first.getByText("Ausstehend",{exact:true}).waitFor();
   assert.match(await first.innerText(),/Quest-Tag: Sonntag, 6\. Dezember 2026/);
   assert.match(await first.innerText(),/Eingereicht: 07\.12\.2026/);
   assert.equal(await first.getByRole("button").count(),0);
   await actor.selectOption("athlete-b");
   assert.equal(await first.count(),0);
   await card("Tagesquest von Testkonto B").waitFor();
   await actor.selectOption("reviewer");
   await first.getByRole("button",{name:"Ablehnen"}).click();
   await p.getByRole("status").getByText(/Wähle für eine Ablehnung/).waitFor();
   await first.getByLabel("Ablehnungsgrund").selectOption("date-unconfirmed");
   await first.getByRole("button",{name:"Ablehnen"}).click();
   await first.getByText("Abgelehnt",{exact:true}).waitFor();
   await actor.selectOption("athlete-a");
   await first.getByText(/Quest-Tag lässt sich nicht prüfen/).waitFor();
   await prev.click();
   const second=card("Kraft-Mission im Gym");
   await second.getByRole("button",{name:"Nachweis nachreichen"}).click();
   await p.getByLabel("Beispielnachweis",{exact:true}).selectOption("fixture-training-summary");
   await p.getByRole("checkbox").check();
   await p.getByRole("button",{name:"Zur Prüfung einreichen"}).click();
   await actor.selectOption("reviewer");
   await second.getByRole("button",{name:"Annehmen"}).click();
   await second.getByText("Angenommen",{exact:true}).waitFor();
   await p.getByRole("status").getByText(/Keine XP gebucht/).waitFor();
   assert.equal(await second.getByRole("button").count(),0);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1&&localStorage.length===0));
   await p.reload();
   await first.getByRole("button",{name:"Nachweis nachreichen"}).waitFor();
   assert.deepEqual(outbound,[]);
   console.log("PASS",name);
  }finally{await c.close();}
 }
}finally{await browser.close();}
