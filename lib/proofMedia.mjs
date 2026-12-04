export const PROOF_ACCEPT = "image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm";
const mediaTypes = {
  "image/jpeg": { extension: "jpg", video: false },
  "image/png": { extension: "png", video: false },
  "image/webp": { extension: "webp", video: false },
  "video/mp4": { extension: "mp4", video: true },
  "video/quicktime": { extension: "mov", video: true },
  "video/webm": { extension: "webm", video: true },
};
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function proofMedia(type, size) {
  const format = Object.hasOwn(mediaTypes, type) ? mediaTypes[type] : null;
  if (!format) return { error: "Bitte nutze JPG, PNG, WEBP, MP4, MOV oder WEBM." };
  const max = format.video ? 25 : 10;
  if (!Number.isFinite(size) || size <= 0) return { error: "Die ausgewählte Datei ist leer." };
  if (size > max * 1024 * 1024) return { error: "Die Datei darf maximal " + max + " MB groß sein." };
  return format;
}

export function proofPath(user, mission, objectId, extension) {
  if (![user, mission, objectId].every((part) => typeof part === "string" && uuid.test(part))
      || !Object.values(mediaTypes).some((format) => format.extension === extension)) throw new Error("Ungültiger Nachweis.");
  return [user, mission, objectId + "." + extension].join("/");
}

export function isVideoProofPath(path) {
  return typeof path === "string" && /\.(?:mp4|mov|webm)$/i.test(path);
}
