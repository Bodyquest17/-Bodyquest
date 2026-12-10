import type {SetLog} from "./arena-set-log.mjs";
import type { RestTimer } from "./restTimer.mjs";
export type ArenaWorkoutDraft={slugs:string[];done:Record<string,number>;weights:Record<string,string>;times?:Record<string,number>;setLogs?:Record<string,SetLog>;targets:Record<string,{sets:number;reps:string}>;started:boolean;workoutId?:string;rest?:RestTimer;guidedSlug?:string;pending?:{slug:string;reps:string}};
type DraftCatalog=ReadonlyArray<{slug:string;category:string;sets:number;reps:string}>;
export function arenaWorkoutDraftKey(ownerId:string):string;
export function sanitizeArenaWorkoutDraft(input:unknown,catalog:DraftCatalog,now?:number):ArenaWorkoutDraft;
export function restoreArenaWorkoutDraft(raw:string|null,catalog:DraftCatalog,now?:number):ArenaWorkoutDraft|null;
export function arenaDurableDraftKey(ownerId:string):string|null;
export function restoreArenaDurableDraft(raw:string|null,ownerId:string,catalog:DraftCatalog,now?:number):ArenaWorkoutDraft|null;
