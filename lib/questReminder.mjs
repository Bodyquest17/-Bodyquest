import {questDay} from "./adaptiveQuests.mjs";
import {isReminderTime} from "./hydrationReminder.mjs";

const defaultReminder = Object.freeze({enabled:false,weeklyEnabled:false,time:"18:00",dismissedDay:null});
const isDay = value => {
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value+"T00:00:00Z");
  return Number.isFinite(date.valueOf())&&date.toISOString().slice(0,10)===value;
};

export function questReminderKey(owner) {
  return typeof owner==="string"&&/^[a-z0-9-]{8,64}$/i.test(owner) ? `bodyquest:quest-reminder:v1:${owner}` : null;
}

export function sanitizeQuestReminder(value) {
  if(!value||typeof value!=="object"||Array.isArray(value)) return {...defaultReminder};
  return {
    enabled:value.enabled===true && isReminderTime(value.time),
    weeklyEnabled:value.weeklyEnabled===true && isReminderTime(value.time),
    time:isReminderTime(value.time)?value.time:defaultReminder.time,
    dismissedDay:isDay(value.dismissedDay)?value.dismissedDay:null,
  };
}

export function readQuestReminder(raw) {
  if(typeof raw!=="string"||raw.length>512) return sanitizeQuestReminder(null);
  try {return sanitizeQuestReminder(JSON.parse(raw));}
  catch {return sanitizeQuestReminder(null);}
}

export function countOpenQuestReminders(missions, day) {
  if(!Array.isArray(missions)||!isDay(day)) return 0;
  return new Set(missions.filter(mission=>
    mission && mission.mission_date===day && typeof mission.id==="string" && mission.id.length>0 &&
      (mission.status==="open"||mission.status==="rejected"),
  ).map(mission=>mission.id)).size;
}

export function getDueQuestReminder(settings, now, state, missions, weekly) {
  if((settings?.enabled!==true&&settings?.weeklyEnabled!==true)||!isReminderTime(settings.time)||
    !(now instanceof Date)||!Number.isFinite(now.valueOf())) return null;
  const day=questDay(now);
  if(settings.dismissedDay===day) return null;
  const [hours,minutes]=settings.time.split(":").map(Number);
  if(now.getHours()*60+now.getMinutes()<hours*60+minutes) return null;
  const count=state==="ready"&&settings.enabled ? countOpenQuestReminders(missions,day) : 0;
  const title=settings.weeklyEnabled&&weekly?.day===day&&typeof weekly.title==="string"
    ? weekly.title.trim().slice(0,100) : "";
  return title ? {day,count,weeklyTitle:title} : count ? {day,count} : null;
}
