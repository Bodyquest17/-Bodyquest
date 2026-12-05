export type GermanRegion="BW"|"BY"|"BE"|"BB"|"HB"|"HH"|"HE"|"MV"|"NI"|"NW"|"RP"|"SL"|"SN"|"ST"|"SH"|"TH";
export const GERMAN_REGIONS:Readonly<Record<GermanRegion,string>>;
export function leaderboardRegionEnabled(value:unknown):boolean;
export function normalizeLeaderboardRegion(value:unknown):GermanRegion|null;
export function parseOwnerLeaderboardRegion(payload:unknown):{region:GermanRegion|null;shared:boolean};
export function parsePublicLeaderboardRegion(payload:unknown):string|null;
