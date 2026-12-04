import { arenaGuide } from "./arenaGuide.mjs";
const known = new Set(arenaGuide.map(entry => entry.slug));

export function readGuideFavorites(raw) {
  try {
    const values = JSON.parse(raw ?? "[]");
    return Array.isArray(values) ? [...new Set(values.filter(value => typeof value === "string" && known.has(value)))] : [];
  } catch { return []; }
}

export function toggleGuideFavorite(values, slug) {
  if (!known.has(slug)) return values;
  return values.includes(slug) ? values.filter(value => value !== slug) : [...values, slug];
}

export function selectGuideFavorites(entries, selected) {
  const ids = new Set(selected);
  return entries.filter(entry => ids.has(entry.slug));
}
