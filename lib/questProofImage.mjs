export const QUEST_PROOF_IMAGE_LIMIT = 10 * 1024 * 1024;
export const QUEST_PROOF_IMAGE_TYPES = ["image/jpeg","image/png","image/webp"];
const messages = {
  type: "Nur JPG, PNG oder WEBP erlaubt.",
  empty: "Die Datei ist leer oder konnte nicht gelesen werden.",
  size: "Das Bild darf maximal 10 MB groß sein.",
};

/** @param {{type: string, size: number}} file
 * @returns {"type"|"empty"|"size"|null} */
export function questProofImageErrorKey(file) {
  if (!QUEST_PROOF_IMAGE_TYPES.includes(file.type)) return "type";
  if (!Number.isFinite(file.size) || file.size <= 0) return "empty";
  if (file.size > QUEST_PROOF_IMAGE_LIMIT) return "size";
  return null;
}

export function questProofImageError(file) {
  const key = questProofImageErrorKey(file);
  return key ? messages[key] : "";
}
