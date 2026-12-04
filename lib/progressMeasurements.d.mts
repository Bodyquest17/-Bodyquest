export type ProgressRange = 30 | 90 | "all";
export type MeasurementPoint = { date:string; value:number; ms:number };
export function toLocalProgressDate(today:Date):string;
export function measurementTimeline<T extends { log_date:string }>(rows:T[],metric:keyof T,range:ProgressRange,today:string):MeasurementPoint[];
export function chartCoordinates(points:MeasurementPoint[]):Array<MeasurementPoint & {x:number;y:number}>;
