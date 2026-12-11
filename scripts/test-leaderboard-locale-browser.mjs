import assert from "node:assert/strict";
const {chromium}=await import(process.env.PLAYWRIGHT_TEST_MODULE??"playwright");
const origin=process.env.BODYQUEST_TEST_ORIGIN??"http://127.0.0.1:3196";
const backend="https://bq-fixture.invalid";
const uid="11111111-0000-0000-0000-000000000001";
const missing="11111111-0000-0000-0000-000000000002";
const session={access_token:"fixture-token",refresh_token:"fixture-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:"2026-01-01"}};
const languages={
  de:["Rangliste","Level 6","Öffentliches Athletenprofil","Profil nicht verfügbar"],
  en:["Leaderboard","Level 6","Public athlete profile","Profile unavailable"],
  tr:["Sıralama","Seviye 6","Herkese açık sporcu profili","Profil kullanılamıyor"],
  ar:["لوحة الصدارة",null,"الملف الرياضي العلني","الملف الشخصي غير متاح"],
  fr:["Classement","Niveau 6","Profil public de l’athlète","Profil indisponible"],
  es:["Clasificación","Nivel 6","Perfil público del deportista","Perfil no disponible"],
  it:["Classifica","Livello 6","Profilo pubblico dell’atleta","Profilo non disponibile"],
  pl:["Ranking","Poziom 6","Publiczny profil sportowca","Profil niedostępny"],
  uk:["Рейтинг","Рівень 6","Публічний профіль спортсмена","Профіль недоступний"],
  ru:["Рейтинг","Уровень 6","Публичный профиль спортсмена","Профиль недоступен"],
};
const player={user_id:uid,username:"Fixture athlete",avatar_url:"https://photo.invalid/athlete.png",level:6,total_xp:4250};
const browser=await chromium.launch({...(process.env.CHROMIUM_BIN?{executablePath:process.env.CHROMIUM_BIN}:{}),args:["--no-sandbox"]});
try {
  const page=await browser.newPage({viewport:{width:320,height:800}});
  const requests=[];
  await page.context().addInitScript(session=>{localStorage.setItem("sb-bq-fixture-auth-token",JSON.stringify(session));},session);
  await page.route("**/*",route=>{
    const req=route.request(),u=new URL(req.url());
    if(u.origin===origin) return route.continue();
    if(u.origin!==backend) return route.abort();
    requests.push([req.method(),u.pathname]);
    const headers={"access-control-allow-origin":origin,"access-control-allow-methods":"*","access-control-allow-headers":"*"};
    if(req.method()==="OPTIONS") return route.fulfill({status:204,headers});
    let json=[];
    if(u.pathname.endsWith("/get_bodyquest_leaderboard")) json=[player];
    if(u.pathname.endsWith("/bq_get_athlete_social_links")) json=[{instagram:"example_fixture",tiktok:null,linkedin:null}];
    if(u.pathname.endsWith("/profiles")) json={id:uid,username:"Fixture",onboarding_done:true,level:6};
    return route.fulfill({status:200,headers,json});
  });
  await page.goto(origin+"/leaderboard");
  for(const [language,[title,level,publicTitle,unavailable]] of Object.entries(languages)){
    await page.evaluate(language=>localStorage.setItem("bodyquest.locale",language),language);
    await page.reload();
    const h=page.getByRole("heading",{level:1,name:title,exact:true});
    await h.waitFor();
    assert.equal(await h.evaluate(el=>el.closest("[lang]")?.getAttribute("lang")),language);
    assert.equal(await h.evaluate(el=>el.closest("[dir]")?.getAttribute("dir")),language==="ar"?"rtl":"ltr");
    await page.getByText(level??/المستوى/, {exact:Boolean(level)}).waitFor();
    await page.locator('a[href="/leaderboard/'+uid+'"]').click();
    await page.getByText(publicTitle,{exact:true}).waitFor();
    await page.getByRole("heading",{name:player.username}).waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if(language==="ru"){
      await page.getByRole("button",{name:"Увеличить фото профиля Fixture athlete"}).click();
      const dlg=page.getByRole("dialog",{name:"Увеличенное фото профиля Fixture athlete"});
      await dlg.getByText("Это фото профиля сейчас недоступно.").waitFor();
      await dlg.getByRole("button",{name:"Закрыть фото профиля"}).click();
    }
    await page.goto(origin+"/leaderboard/"+missing);
    await page.getByRole("heading",{name:unavailable}).waitFor();
    await page.goto(origin+"/leaderboard");
  }
  assert.equal(requests.some(([method,path])=>method==="POST"&&!/get_bodyquest_leaderboard|bq_get_athlete_social_links/.test(path)),false);
  console.log("10 leaderboard and athlete-profile locales at 320px; locale persistence, RTL, private profile exclusion, picture dialog and RPC isolation passed.");
} finally {await browser.close();}
