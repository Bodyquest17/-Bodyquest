import assert from 'node:assert/strict';import {chromium,devices} from '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const origin='http://127.0.0.1:3196', backend='https://bq-fixture.invalid', uid='11111111-0000-0000-0000-000000000001';
const profile={id:uid,username:'Fixture',level:2,age:28,weight_kg:80,goal_primary:'kraft',goals_secondary:[],onboarding_done:true,total_xp:0};
const user={id:uid,aud:'authenticated',role:'authenticated',email:'fixture@example.invalid',app_metadata:{},user_metadata:{},created_at:'2026-01-01'};
const session={access_token:'fixture-token',refresh_token:'fixture-refresh',token_type:'bearer',expires_at:Math.floor(Date.now()/1000)+3600,user};
const browser=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 for(const [lang, width, quick, training, notif, routeLabels] of [
 ['ru',320,'Быстрый доступ','Открыть тренировки','Открыть уведомления',['Ежедневные задания','Испытания','Здоровье','Рейтинг']],
 ['de',1280,'Schnellzugriff','Training öffnen','Mitteilungen öffnen',['Tagesquests','Challenges','Health','Rangliste']],
 ]){
  const c=await browser.newContext(width===320?{...devices['Pixel 7'],viewport:{width,height:780},locale:'ru-RU'}:{viewport:{width,height:800},locale:'de-DE'});
  await c.addInitScript(({session,lang})=>{localStorage.setItem('bodyquest.locale',lang);localStorage.setItem('sb-bq-fixture-auth-token',JSON.stringify(session));},{session,lang});
  let writes=[];
  await c.route('**/*',async r=>{
    const q=r.request(),url=new URL(q.url());if(url.origin===origin)return r.continue();if(url.origin!==backend)return r.abort();
    const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'*','access-control-allow-headers':'*'};
    if(q.method()==='OPTIONS')return r.fulfill({status:204,headers});
    if(q.method()!=='GET')writes.push(url.pathname);
    return r.fulfill({json:url.pathname==='/rest/v1/profiles'?profile:url.pathname==='/auth/v1/user'?user:[],headers});
  });
  const p=await c.newPage();await p.goto(origin+'/dashboard');await p.getByRole('heading',{name:quick,exact:true}).waitFor({timeout:20000});
  assert.equal(await p.locator('[data-bodyquest-dashboard-training]').getAttribute('href'),'/arena');
  assert.match(await p.locator('[data-bodyquest-dashboard-training]').innerText(),new RegExp(training)); 
  assert.equal(await p.getByRole('link',{name:notif,exact:true}).getAttribute('href'),'/mitteilungen');
  for(const [i,href] of ['/quests','/challenges','/health','/leaderboard'].entries()){
    const s=p.locator('a[href="'+href+'"]').filter({hasText:routeLabels[i]}).first();
    assert.ok(await s.isVisible(),href);assert.ok((await s.boundingBox()).height>=44);
  }
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow');
  assert.ok(writes.every(x=>['/rest/v1/rpc/get_today_missions','/rest/v1/rpc/goal_progress'].includes(x)));
  await c.close();console.log(lang,width,'dashboard entry UI and links pass, no external writes');
 }
} finally{await browser.close();}
