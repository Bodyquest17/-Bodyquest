export type SocialPlatform = "instagram" | "tiktok" | "linkedin";
export type SocialHandles = Record<SocialPlatform, string | null>;
export type SocialPreference = SocialHandles & Record<`share_${SocialPlatform}`, boolean>;
export const SOCIAL: Record<SocialPlatform,{label:string;example:string;host:string;prefix:string;pattern:RegExp}>;
export const socialKeys: readonly SocialPlatform[];
export function socialHandle(platform: SocialPlatform, input: unknown): string | null;
export function socialUrl(platform: SocialPlatform, handle: unknown): string | null;
export function socialEditorField(handle?:string|null, storedShare?:boolean|null): {input:string;share:boolean};
