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
