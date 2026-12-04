export const QUEST_PROOF_IMAGE_LIMIT = 10 * 1024 * 1024;
export const QUEST_PROOF_IMAGE_TYPES = ["image/jpeg","image/png","image/webp"];
export function questProofImageError(file) {
  if (!QUEST_PROOF_IMAGE_TYPES.includes(file.type)) return "Nur JPG, PNG oder WEBP erlaubt.";
  if (!Number.isFinite(file.size) || file.size <= 0) return "Die Datei ist leer oder konnte nicht gelesen werden.";
  if (file.size > QUEST_PROOF_IMAGE_LIMIT) return "Das Bild darf maximal 10 MB groß sein.";
  return "";
}
