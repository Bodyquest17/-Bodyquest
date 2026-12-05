export const GERMAN_REGIONS=Object.freeze({
  BW:"Baden-Württemberg",BY:"Bayern",BE:"Berlin",BB:"Brandenburg",HB:"Bremen",HH:"Hamburg",
  HE:"Hessen",MV:"Mecklenburg-Vorpommern",NI:"Niedersachsen",NW:"Nordrhein-Westfalen",
  RP:"Rheinland-Pfalz",SL:"Saarland",SN:"Sachsen",ST:"Sachsen-Anhalt",SH:"Schleswig-Holstein",TH:"Thüringen",
});

export function leaderboardRegionEnabled(value) {
  return value==="1";
}
export function normalizeLeaderboardRegion(value) {
  return typeof value==="string"&&Object.hasOwn(GERMAN_REGIONS,value)?value:null;
}
export function parseOwnerLeaderboardRegion(payload) {
  if(!Array.isArray(payload)||payload.length!==1)return {region:null,shared:false};
  const item=payload[0];
  const region=normalizeLeaderboardRegion(item?.region_code);
  return {region,shared:region!==null&&item?.share_region===true};
}
export function parsePublicLeaderboardRegion(payload) {
  if(!Array.isArray(payload)||payload.length!==1)return null;
  const item=payload[0];
  // Public endpoint is deliberately one-column. Ignore a widened result entirely.
  if(!item||typeof item!=="object"||Object.keys(item).length!==1)return null;
  const region=normalizeLeaderboardRegion(item.region_code);
  return region===null?null:GERMAN_REGIONS[region];
}
