export const restPresets: readonly number[];
export function remainingRest(deadline: number, now: number): number;
export function formatRest(milliseconds: number): string;

export type RestTimer = {preset:number;left:number;deadline:number|null};
export function initialRestTimer(preset?:number):RestTimer;
export function sanitizeRestTimer(value:unknown,now?:number):RestTimer|null;
export function restTimerLeft(timer:RestTimer,now:number):number;
export function toggleRestTimer(timer:RestTimer,now:number):RestTimer;
