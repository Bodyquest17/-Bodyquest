export const QUEST_PROOF_IMAGE_LIMIT: number;
export const QUEST_PROOF_IMAGE_TYPES: string[];
export function questProofImageError(file: {type:string;size:number}): string;
export function questProofImageErrorKey(file: {type:string;size:number}): "type"|"empty"|"size"|null;
