import { sanitizeQuestWeek, weekActivities } from "./weeklyQuestPlan.mjs";

const validTime = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function questWeekSyncPreviewAllowed(stage,flag) {
  return stage==="preview" && flag==="1";
}

/** Project only the seven coarse schedule choices and optional local clock times. */
export function toQuestWeekSyncPayload(week) {
  return sanitizeQuestWeek(week).map(({kind,time})=>({kind,time}));
}

export function parseSyncedQuestWeek(week) {
  if(!Array.isArray(week)||week.length!==7) return null;
  const valid=Array.from(week).every(slot=>{
    if(!slot||typeof slot!=="object"||Array.isArray(slot)||Object.keys(slot).length!==2
      ||!Object.hasOwn(slot,"kind")||!Object.hasOwn(slot,"time")
      ||typeof slot.kind!=="string"||!Object.hasOwn(weekActivities,slot.kind)||typeof slot.time!=="string") return false;
    return slot.time===""||(["football","strength","other"].includes(slot.kind)&&validTime.test(slot.time));
  });
  return valid ? week.map(({kind,time})=>({kind,time})) : null;
}

export function readQuestWeekSyncRow(value) {
  if(!value||typeof value!=="object"||typeof value.revision!=="string"||!uuid.test(value.revision)) return null;
  const week=parseSyncedQuestWeek(value.week);
  return week ? {week,revision:value.revision} : null;
}

/** Preserve a browser-only label only if the corresponding coarse slot did not change. */
export function applySyncedQuestWeek(remote,local) {
  const validated=parseSyncedQuestWeek(remote);
  if(!validated) return null;
  const existing=sanitizeQuestWeek(local);
  return validated.map(({kind,time},i)=>({
    kind,time,sport:kind==="other"&&existing[i].kind==="other"&&existing[i].time===time?existing[i].sport:"",
  }));
}

export function equalQuestWeekSyncPayload(left,right) {
  const a=parseSyncedQuestWeek(left),b=parseSyncedQuestWeek(right);
  return Boolean(a&&b&&a.every((slot,i)=>slot.kind===b[i].kind&&slot.time===b[i].time));
}
