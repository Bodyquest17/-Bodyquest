export const PROOF_ACCEPT: string;
export function videoTypeForSelection(type: string, name: string): string;
export function proofMedia(type: string, size: number): { extension: string; video: boolean; error?: never } | { error: string };
export function proofPath(user: string, mission: string, objectId: string, extension: string): string;
export const VIDEO_PROOF_BUCKET: "bodyquest-mission-videos";
export const PHOTO_PROOF_BUCKET: "mission-proofs";
export const VIDEO_PROOF_MAX_MIB: number;
export function proofStoragePath(path: string): { bucket: string; key: string; video: boolean };
