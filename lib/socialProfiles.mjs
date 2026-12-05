export const SOCIAL = {
  instagram: { label: "Instagram", example: "@konto", host: "instagram.com", prefix: "/", pattern: /^[a-z0-9._]{1,30}$/i },
  tiktok: { label: "TikTok", example: "@konto", host: "tiktok.com", prefix: "/@", pattern: /^[a-z0-9._]{1,24}$/i },
  linkedin: { label: "LinkedIn", example: "linkedin.com/in/dein-name", host: "linkedin.com", prefix: "/in/", pattern: /^[a-z0-9-]{1,100}$/i },
};
export const socialKeys = Object.freeze(Object.keys(SOCIAL));

export function socialHandle(platform, input) {
  if (!Object.hasOwn(SOCIAL,platform) || typeof input !== "string") return null;
  let value = input.trim();
  if (!value) return "";
  const def = SOCIAL[platform];
  if (value.includes("/") || value.includes(":")) {
    if (!/^https:\/\//i.test(value)) {
      if (value.includes("://")) return null;
      value = "https://" + value;
    }
    let url;
    try { url = new URL(value); } catch { return null; }
    if (url.protocol !== "https:" || url.port || url.username || url.password ||
        ![def.host,"www."+def.host].includes(url.hostname) || !url.pathname.startsWith(def.prefix)) return null;
    value = url.pathname.slice(def.prefix.length).replace(/\/$/, "");
  } else value = value.replace(/^@/, "");
  if (!def.pattern.test(value) || /^\.+$/.test(value) || /^-+$/.test(value)) return null;
  return value;
}

export function socialUrl(platform, handle) {
  if (typeof handle !== "string" || !Object.hasOwn(SOCIAL,platform) || !SOCIAL[platform].pattern.test(handle)) return null;
  const valid = socialHandle(platform,handle);
  const def = SOCIAL[platform];
  return valid ? `https://www.${def.host}${def.prefix}${encodeURIComponent(valid)}` : null;
}

export function socialEditorField(handle, storedShare) {
  // New links stay private until explicitly shared; preserve prior saved settings.
  if (typeof handle !== "string" || handle.length === 0) return {input:"",share:false};
  return {input:handle,share:storedShare === true};
}
