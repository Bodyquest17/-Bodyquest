// Private BodyQuest staging composer. No route, token storage, or implicit role grant.
const PROJECT = "bodyquest";
const REAL_BODYQUEST_REF = "urehfodgscgveyiyftvr";
const UUID = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const PROJECT_REF = /^[a-z0-9]{20}$/;
const BEARER = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/;

export function makeCoachOwnerVerifier({ configuration, fetchAuth } = {}) {
  const { project, environment, enabled, stagingRef, url, anonKey, ownerId } = configuration ?? {};
  const pinned = typeof stagingRef === "string" && PROJECT_REF.test(stagingRef) &&
    stagingRef !== REAL_BODYQUEST_REF && url === "https://" + stagingRef + ".supabase.co";
  const on = project === PROJECT && environment === "isolated-staging" && enabled === true &&
    pinned && typeof ownerId === "string" && UUID.test(ownerId) &&
    typeof anonKey === "string" && /^sb_publishable_[A-Za-z0-9_-]{20,100}$/.test(anonKey) && typeof fetchAuth === "function";
  return async request => {
    if (!on || request?.method !== "POST") return null;
    try {
      const header = request.headers.get("authorization");
      const token = typeof header === "string" && header.length <= 8192 ? BEARER.exec(header)?.[1] : null;
      if (!token) return null;
      const upstream = (path, method, body) => fetchAuth(url + path, {
        method, headers: { apikey: anonKey, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        ...(body !== undefined ? { body } : {}), cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4000)
      });
      // Validate the credential on the pinned Auth server, not browser metadata or decoded claims.
      const userResponse = await upstream("/auth/v1/user","GET");
      if (userResponse?.ok !== true) return null;
      const user = await userResponse.json();
      if (typeof user?.id !== "string" || !UUID.test(user.id) ||
        user.id.toLowerCase() !== ownerId.toLowerCase() || user.is_anonymous !== false ||
        user.role !== "authenticated" || user.deleted_at || user.banned_until) return null;
      // Use the member credential under normal rights. This RPC must be present
      // and reviewed independently on the exact staging instance, with no writes.
      const adminResponse = await upstream("/rest/v1/rpc/is_bodyquest_admin","POST","{}");
      if (adminResponse?.ok !== true || (await adminResponse.json()) !== true) return null;
      return { id: user.id, project: PROJECT, active: true, admin: true, owner: true };
    } catch { return null; }
  };
}
