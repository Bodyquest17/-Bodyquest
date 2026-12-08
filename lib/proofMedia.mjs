export const PROOF_ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm";
export const VIDEO_PROOF_BUCKET = "bodyquest-mission-videos";
export const PHOTO_PROOF_BUCKET = "mission-proofs";
export const VIDEO_PROOF_MAX_MIB = 6;
const mediaTypes = {
  "image/jpeg": { extension: "jpg", video: false },
  "image/png": { extension: "png", video: false },
  "image/webp": { extension: "webp", video: false },
  "video/mp4": { extension: "mp4", video: true },
  "video/quicktime": { extension: "mov", video: true },
  "video/webm": { extension: "webm", video: true },
};
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Some mobile file pickers omit the MIME type. Infer a type only for a
// known video extension with an empty/opaque type; the local player still
// has to report a usable video track before submission is possible.
export function videoTypeForSelection(type, name) {
  if (type !== "" && type !== "application/octet-stream") return type;
  const extension = typeof name === "string" ? name.match(/\.(mp4|mov|webm)$/i)?.[1]?.toLowerCase() : undefined;
  if (extension === "mp4") return "video/mp4";
  if (extension === "mov") return "video/quicktime";
  if (extension === "webm") return "video/webm";
  return type;
}

export function proofMedia(type, size) {
  const format = Object.hasOwn(mediaTypes, type) ? mediaTypes[type] : null;
  if (!format) return { error: "Bitte nutze JPG, PNG, WEBP, MP4, MOV oder WEBM." };
  const max = format.video ? VIDEO_PROOF_MAX_MIB : 10;
  if (!Number.isFinite(size) || size <= 0) return { error: "Die ausgewählte Datei ist leer." };
  if (size > max * 1024 * 1024) return { error: "Die Datei darf maximal " + max + " MB groß sein." };
  return format;
}

export function proofPath(user, mission, objectId, extension) {
  if (![user, mission, objectId].every((part) => typeof part === "string" && uuid.test(part))
      || !Object.values(mediaTypes).some((format) => format.extension === extension)) throw new Error("Ungültiger Nachweis.");
  return [user, mission, objectId + "." + extension].join("/");
}

export function proofStoragePath(path) {
  const match=typeof path === "string" && /^@video\/([0-9a-f-]{36}\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(?:mp4|mov|webm))$/.exec(path);
  if (!match) return { bucket: PHOTO_PROOF_BUCKET, key: path, video: false };
  const [user,mission,file] = match[1].split("/");
  if (![user,mission,file.slice(0,file.lastIndexOf("."))].every(part=>uuid.test(part))) return { bucket: PHOTO_PROOF_BUCKET, key: path, video: false };
  return { bucket: VIDEO_PROOF_BUCKET, key: match[1], video: true };
}
