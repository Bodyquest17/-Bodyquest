import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { chromium, devices } = await import(process.env.PLAYWRIGHT_TEST_MODULE ?? "playwright");
const origin = process.env.BODYQUEST_TEST_ORIGIN ?? "http://127.0.0.1:3040";
const backend = "https://bq-fixture.invalid";
const uid = "11111111-0000-4000-8000-000000000001";
const browser = await chromium.launch({ ...(process.env.CHROMIUM_BIN ? { executablePath: process.env.CHROMIUM_BIN } : {}), args: ["--no-sandbox"] });
try {
  for (const [mode, device, points] of [["desktop", { viewport: { width: 1280, height: 900 } }, 1500], ["mobile", devices["Pixel 7"], 1999]]) {
    const context = await browser.newContext(device);
    const api = [];
    const user = { id: uid, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
    const session = { access_token: "fixture-token", refresh_token: "fixture-refresh", token_type: "bearer", expires_at: Math.floor(Date.now()/1000)+3600, user };
    await context.addInitScript(value => localStorage.setItem("sb-bq-fixture-auth-token", JSON.stringify(value)), session);
    await context.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      if (url.origin === origin) return route.continue();
      if (url.origin !== backend) return route.abort();
      const headers = { "access-control-allow-origin": origin, "access-control-allow-methods": "*", "access-control-allow-headers": "*" };
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      api.push([req.method(), url.pathname]);
      if (url.pathname === "/rest/v1/profiles") return route.fulfill({ status: 200, headers, json: {
        id: uid, username: "Fixture", onboarding_done: true, goals_secondary: [], notifications: {}, level: 5, total_xp: points,
      } });
      if (url.pathname === "/rest/v1/achievement_defs") return route.fulfill({ status:200, headers, json:[
        {key:"first",title:"Erste Quest",description:"Eine Quest geschafft.",icon:"Trophy",metric:"missions_total",threshold:1},
        {key:"more",title:"Fünf Quests",description:"Fünf Quests geschafft.",icon:"Trophy",metric:"missions_total",threshold:5},
      ] });
      if (url.pathname === "/rest/v1/user_achievements") return route.fulfill({ status:200, headers, json:[{key:"first"}] });
      if (url.pathname === "/rest/v1/rpc/user_stats") return route.fulfill({ status: 200, headers, json: { missions_total: 1 } });
      return route.fulfill({ status: 200, headers, json: [] });
    });
    try {
      const page = await context.newPage();
      await page.goto(origin+"/fortschritt#xp-meilensteine");
      const card = page.getByRole("region", { name: "XP-Meilensteine" });
      await card.waitFor();
      await card.getByText("Nächster Rang: Fighter", { exact: true }).waitFor();
      assert.equal(await card.getByRole("progressbar", { name: "XP-Fortschritt bis Rang Fighter" }).getAttribute("aria-valuenow"), mode === "desktop" ? "75" : "99");
      assert.ok(await card.getByText(mode === "desktop" ? "Noch 500 XP" : "Noch 1 XP").isVisible());
      await card.getByText("Alle Rang-Meilensteine", { exact: true }).click();
      assert.equal(await card.getByRole("listitem").count(), 8);
      assert.ok(await card.getByText(/^Immortal/).isVisible());
      const badgeLink=card.getByRole("link",{name:/^Zu deinen Erfolgsabzeichen/});
      await badgeLink.getByText("1 von 2 freigeschaltet").waitFor();
      await badgeLink.click();
      await page.waitForURL(url=>url.hash==="#halle-der-erfolge");
      assert.equal(new URL(page.url()).hash,"#halle-der-erfolge");
      await page.getByRole("region",{name:"Halle der Erfolge"}).getByText("Erste Quest",{exact:true}).waitFor();
      await card.getByText("Wofür bekomme ich XP?",{exact:true}).click();
      assert.equal(await card.getByRole("link",{name:"Offizielle Tagesquests"}).getAttribute("href"),"/quests#today-quests");
      assert.equal(await card.getByRole("link",{name:"Trainings-Arena"}).getAttribute("href"),"/arena");
      const [download]=await Promise.all([
        page.waitForEvent("download"),card.getByRole("link",{name:"Meine Rangkarte speichern",exact:true}).click()
      ]);
      assert.equal(download.suggestedFilename(),"bodyquest-rang-rookie.svg");
      const svg=await readFile(await download.path(),"utf8");
      assert.match(svg,/<title>BodyQuest Rangkarte: Rookie<\/title>/);
      assert.doesNotMatch(svg,/Fighter|Fixture|11111111/);
      await page.waitForLoadState("networkidle");
      const beforeToggle = api.length;
      await card.getByText("Alle Rang-Meilensteine", { exact: true }).click();
      assert.equal(api.length, beforeToggle);
      assert.ok(api.every(([verb, pathname]) => verb === "GET" || (
        verb === "POST" && ["/rest/v1/rpc/user_stats", "/rest/v1/rpc/week_overview", "/rest/v1/rpc/check_achievements"].includes(pathname)
      )));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      console.log(`XP-Meilensteine ${mode}: echte Ranggrenze, Zahl und Status geprüft; keine neue API oder Änderung.`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
