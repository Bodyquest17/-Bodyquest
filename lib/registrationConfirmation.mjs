const registrationParams = [
  "code", "token", "token_hash", "access_token", "refresh_token", "provider_token", "provider_refresh_token",
  "expires_at", "expires_in", "token_type", "type", "sb_flow_id", "error", "error_code", "error_description", "redirect_to",
];

/** Return a same-page path without auth material, or null if nothing was removed. */
export function cleanRegistrationCallbackPath(href) {
  const url = new URL(href);
  if (url.pathname !== "/bestaetigt" && url.pathname !== "/bestaetigt/") return null;
  const fragment = new URLSearchParams(url.hash.slice(1));
  let removed = false;
  let fragmentChanged = false;
  for (const key of registrationParams) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      removed = true;
    }
    if (fragment.has(key)) {
      fragment.delete(key);
      fragmentChanged = true;
    }
  }
  if (fragmentChanged) url.hash = fragment.toString();
  return removed || fragmentChanged ? url.pathname + url.search + url.hash : null;
}

/** The confirmation page can also be opened directly and must not imply success. */
export function readRegistrationCallback(search, hash) {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  if ([query, fragment].some(params => ["error", "error_code", "error_description"].some(key => params.has(key)))) {
    return { kind: "error" };
  }
  const accessToken = fragment.get("access_token");
  const code = query.get("code");
  const type = fragment.get("type") ?? query.get("type");
  if (type !== null && type !== "signup") return { kind: "error" };
  if (code && !accessToken) return { kind: "code", code };
  if (accessToken && !code && fragment.get("refresh_token") && fragment.get("expires_in") && fragment.get("token_type")) {
    return { kind: "implicit", accessToken };
  }
  if ([query, fragment].some(params => ["code", "access_token", "refresh_token", "token_hash", "type"].some(key => params.has(key)))) {
    return { kind: "error" };
  }
  return { kind: "none" };
}

export async function resolveRegistrationConfirmation(callback, auth) {
  if (callback.kind === "none" || callback.kind === "error") return callback.kind;
  try {
    let accessToken;
    if (callback.kind === "code") {
      const result = await auth.exchangeCodeForSession(callback.code);
      if (result.error || result.data?.redirectType === "recovery") return "error";
      accessToken = result.data?.session?.access_token;
    } else {
      if ((await auth.initialize()).error) return "error";
      const result = await auth.getSession();
      if (result.error || result.data?.session?.access_token !== callback.accessToken) return "error";
      accessToken = callback.accessToken;
    }
    if (!accessToken) return "error";
    const result = await auth.getUser(accessToken);
    return !result.error && result.data?.user?.email_confirmed_at ? "ok" : "error";
  } catch {
    return "error";
  }
}
