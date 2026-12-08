import assert from "node:assert/strict";

const { chromium, devices } = await import(process.env.PLAYWRIGHT_TEST_MODULE ?? "playwright");
const origin = process.env.BODYQUEST_TEST_ORIGIN ?? "http://127.0.0.1:3040";
const fixture = "https://bq-fixture.invalid";
const uid = "11111111-0000-0000-0000-000000000001";
const encoded = value => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = [encoded({ alg: "HS256", typ: "JWT" }), encoded({ sub: uid, role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 }), "fixture"].join(".");
const user = { id: uid, email: "fixture@example.invalid", email_confirmed_at: "2026-01-01T00:00:00.000Z", app_metadata: {}, user_metadata: {}, aud: "authenticated", created_at: "2026-01-01T00:00:00.000Z" };
const session = { access_token: token, refresh_token: "fixture-refresh", expires_in: 3600, token_type: "bearer", user };

const browser = await chromium.launch({ ...(process.env.CHROMIUM_BIN ? { executablePath: process.env.CHROMIUM_BIN } : {}), args: ["--no-sandbox"] });
try {
  for (const [device, profile] of [["desktop", { viewport: { width: 1280, height: 900 } }], ["mobile", devices["iPhone 13"]]]) {
    for (const mode of ["direct", "expired", "foreign-flow", "implicit", "implicit-unverified", "pkce", "pkce-rejected"]) {
      const ctx = await browser.newContext({ ...profile, locale: "de-DE", reducedMotion: "reduce" });
      try {
        const requests = [];
        if (mode.startsWith("pkce")) {
          await ctx.addInitScript(() => localStorage.setItem("sb-bq-fixture-auth-token-code-verifier", JSON.stringify("fixture-verifier")));
        }
        await ctx.route("**/*", route => {
          const req = route.request();
          const url = new URL(req.url());
          if (url.origin === origin) return route.continue();
          if (url.origin !== fixture) return route.abort();
          const headers = { "access-control-allow-origin": origin, "access-control-allow-methods": "*", "access-control-allow-headers": "*" };
          if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
          requests.push([req.method(), url.pathname]);
          if (url.pathname === "/auth/v1/user") {
            assert.equal(req.method(), "GET");
            assert.equal(req.headers().authorization, "Bearer " + token);
            return route.fulfill({ status: 200, headers, json: mode === "implicit-unverified" ? { ...user, email_confirmed_at: null } : user });
          }
          if (url.pathname === "/auth/v1/token" && url.searchParams.get("grant_type") === "pkce") {
            assert.equal(req.method(), "POST");
            assert.deepEqual(req.postDataJSON(), { auth_code: "fixture-code", code_verifier: "fixture-verifier" });
            if (mode === "pkce-rejected") return route.fulfill({ status: 400, headers, json: { code: "flow_state_expired", msg: "Expired synthetic verifier" } });
            return route.fulfill({ status: 200, headers, json: session });
          }
          throw new Error("Unexpected request to fixture");
        });
        const page = await ctx.newPage();
        const suffix = mode === "expired" ? "?utm_source=fixture&error_code=otp_expired#refresh_token=stale&section=help"
          : mode === "foreign-flow" ? "?type=recovery&code=should-not-exchange&redirect_to=https%3A%2F%2Fother.invalid"
          : mode.startsWith("implicit") ? `#type=signup&access_token=${token}&refresh_token=fixture-refresh&expires_in=3600&token_type=bearer`
          : mode.startsWith("pkce") ? "?code=fixture-code&sb_flow_id=synthetic-flow" : "?utm_source=unchanged#instructions";
        const response = await page.goto(origin + "/bestaetigt" + suffix);
        assert.equal(response.headers()["referrer-policy"],"no-referrer");
        if (mode === "implicit" || mode === "pkce") {
          await page.getByRole("heading", { name: "Bestätigung erfolgreich!" }).waitFor();
          assert.equal(await page.getByRole("link", { name: "Los geht’s" }).getAttribute("href"), "/dashboard");
          assert.equal(new URL(page.url()).hash, "");
          assert.equal(new URL(page.url()).search, "");
          assert.ok(requests.some(([method, path]) => method === "GET" && path === "/auth/v1/user"));
          if (mode === "pkce") assert.equal(requests.filter(([method,path])=>method==="POST"&&path==="/auth/v1/token").length,1);
        } else {
          await page.getByRole("heading", { name: mode === "direct" ? "Bestätige zuerst deine E-Mail-Adresse." : "Der Link ist abgelaufen oder wurde schon benutzt" }).waitFor();
          assert.equal(await page.getByRole("heading", { name: "Bestätigung erfolgreich!" }).count(), 0);
          const remaining = new URL(page.url());
          assert.equal(remaining.origin,origin);
          assert.equal(remaining.pathname,"/bestaetigt");
          const expected = {
            direct:["?utm_source=unchanged","#instructions"],
            expired:["?utm_source=fixture","#section=help"],
          }[mode] ?? ["",""];
          assert.deepEqual([remaining.search,remaining.hash],expected);
          if (["direct","expired","foreign-flow"].includes(mode)) assert.deepEqual(requests, []);
          if (mode === "pkce-rejected") assert.deepEqual(requests, [["POST","/auth/v1/token"]]);
        }
        console.log(device, mode, "passed");
      } finally { await ctx.close(); }
    }
  }
} finally { await browser.close(); }
