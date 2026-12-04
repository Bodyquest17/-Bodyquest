export const PROOF_ACCEPT: string;
export function proofMedia(type: string, size: number): { extension: string; video: boolean; error?: never } | { error: string };
export function proofPath(user: string, mission: string, objectId: string, extension: string): string;
export function isVideoProofPath(path: unknown): boolean;
