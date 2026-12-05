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
    for (const mode of ["direct", "expired", "implicit", "implicit-unverified", "pkce"]) {
      const ctx = await browser.newContext({ ...profile, locale: "de-DE", reducedMotion: "reduce" });
      try {
        const requests = [];
        if (mode === "pkce") {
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
            return route.fulfill({ status: 200, headers, json: session });
          }
          throw new Error("Unexpected request to fixture");
        });
        const page = await ctx.newPage();
        const suffix = mode === "expired" ? "#error_code=otp_expired" : mode.startsWith("implicit") ? `#type=signup&access_token=${token}&refresh_token=fixture-refresh&expires_in=3600&token_type=bearer` : mode === "pkce" ? "?code=fixture-code" : "";
        await page.goto(origin + "/bestaetigt" + suffix);
        if (mode === "implicit" || mode === "pkce") {
          await page.getByRole("heading", { name: "Bestätigung erfolgreich!" }).waitFor();
          assert.equal(await page.getByRole("link", { name: "Los geht’s" }).getAttribute("href"), "/dashboard");
          assert.equal(new URL(page.url()).hash, "");
          assert.equal(new URL(page.url()).search, "");
          assert.ok(requests.some(([method, path]) => method === "GET" && path === "/auth/v1/user"));
        } else {
          await page.getByRole("heading", { name: mode === "direct" ? "Bestätige zuerst deine E-Mail-Adresse." : "Der Link ist abgelaufen oder wurde schon benutzt" }).waitFor();
          assert.equal(await page.getByRole("heading", { name: "Bestätigung erfolgreich!" }).count(), 0);
          if (mode === "direct" || mode === "expired") assert.deepEqual(requests, []);
        }
        console.log(device, mode, "passed");
      } finally { await ctx.close(); }
    }
  }
} finally { await browser.close(); }
