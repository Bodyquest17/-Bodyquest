import { buildAdaptiveQuests } from "./adaptiveQuests.mjs";

const days = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
export const weekDays = Object.freeze(days.map((label, index) => ({ index, label, short: label.slice(0, 2) })));
export const weekActivities = Object.freeze({
  flexible: "Noch offen", football: "Fußball", strength: "Krafttraining", padel:"Padel", boxing:"Boxen", recovery: "Erholung", other: "Andere Sportart",
});
export const maxDailyUnits=5;
export const isWeekSport=kind=>typeof kind==="string"&&Object.hasOwn(weekActivities,kind)&&kind!=="flexible"&&kind!=="recovery";

function sanitizeUnit(item){
  const kind=typeof item?.kind==="string"&&Object.hasOwn(weekActivities,item.kind)?item.kind:"flexible";
  const time=isWeekSport(kind)&&typeof item?.time==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(item.time)?item.time:"";
  const sport=kind==="other"&&typeof item?.sport==="string"?item.sport.trim().slice(0,30):"";
  return {kind,time,sport};
}

export function sanitizeQuestWeek(value) {
  return days.map((_,index)=>{
    const item=Array.isArray(value)?value[index]:null;
    const first=sanitizeUnit(item);
    const more=Array.isArray(item?.more)?item.more.slice(0,maxDailyUnits-1).map(sanitizeUnit).filter(unit=>isWeekSport(unit.kind)):[];
    if(first.kind==="recovery"||!more.length)return first;
    if(first.kind==="flexible"){
      const [next,...rest]=more;
      return rest.length?{...next,more:rest}:next;
    }
    return {...first,more};
  });
}
export function weekSportUnits(slot){
  if(slot?.kind==="recovery")return [];
  return [slot,...(Array.isArray(slot?.more)?slot.more.slice(0,maxDailyUnits-1):[])].map(sanitizeUnit)
    .filter(unit=>isWeekSport(unit.kind))
    .sort((a,b)=>(a.time||"99:99").localeCompare(b.time||"99:99"));
}
// Recurring local schedule: only a known start can be called the next appointment.
export function nextTimedWeekUnit(week, today, time) {
  if (!Array.isArray(week) || !Number.isInteger(today) || today < 0 || today > 6 ||
      typeof time !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  for (let daysAway = 0; daysAway <= 7; daysAway++) {
    const index = (today + daysAway) % 7;
    const unit = weekSportUnits(week[index]).find(item => item.time && (daysAway > 0 || item.time >= time));
    if (unit) return { index, daysAway, unit };
  }
  return null;
}
// Only equal start times are known conflicts; no durations are available.
export function repeatedWeekStartTimes(slot){
  const seen=new Set(), repeated=new Set();
  for(const {time} of weekSportUnits(slot)){
    if(!time)continue;
    if(seen.has(time))repeated.add(time);
    seen.add(time);
  }
  return [...repeated];
}
export function weekDayDescription(slot){
  const entries=weekSportUnits(slot);
  return entries.length?entries.map(unit=>plannedActivity(unit)+(unit.time?" um "+unit.time:"")).join(" · "):plannedActivity(sanitizeUnit(slot));
}
const unitFingerprint=unit=>JSON.stringify([plannedActivity(unit).trim().replace(/\s+/g," ").toLocaleLowerCase("de-DE"),unit.time]);
export function copyWeekUnit(week,sourceIndex,entryIndex,targetIndex){
  if(!Array.isArray(week)||week.length!==7||![sourceIndex,targetIndex].every(v=>Number.isInteger(v)&&v>=0&&v<7)||
    sourceIndex===targetIndex||!Number.isInteger(entryIndex)||entryIndex<0||entryIndex>=maxDailyUnits)return {status:"invalid",week};
  const source=week[sourceIndex];
  const unit=sanitizeUnit(entryIndex===0?source:source?.more?.[entryIndex-1]);
  if(!isWeekSport(unit.kind))return {status:"invalid",week};
  const target=week[targetIndex]??sanitizeUnit(null);
  if(target?.kind==="recovery")return {status:"rest",week};
  const more=Array.isArray(target?.more)?target.more:[];
  if([target,...more].map(sanitizeUnit).some(row=>isWeekSport(row.kind)&&unitFingerprint(row)===unitFingerprint(unit)))
    return {status:"duplicate",week};
  if(more.length>=maxDailyUnits-1)return {status:"full",week};
  const next=target?.kind==="flexible"?{...target,...unit}:{...target,more:[...more,unit]};
  return {status:"added",week:week.map((row,index)=>index===targetIndex?next:row)};
}
// Only remove from the source after the destination has accepted the unit.
export function moveWeekUnit(week,sourceIndex,entryIndex,targetIndex){
  const result=copyWeekUnit(week,sourceIndex,entryIndex,targetIndex);
  if(result.status!=="added")return result;
  const source=week[sourceIndex];
  const more=source.more??[];
  let replacement;
  if(entryIndex===0){
    const [first,...remaining]=more;
    replacement=first?(remaining.length?{...first,more:remaining}:first):sanitizeUnit(null);
  }else{
    const remaining=more.filter((_,index)=>index!==entryIndex-1);
    const {more: _previous, ...first}=source;
    replacement=remaining.length?{...first,more:remaining}:first;
  }
  return {status:"added",week:result.week.map((row,index)=>index===sourceIndex?replacement:row)};
}
export function weekDayIndex(day) {
  return (new Date(day + "T12:00:00Z").getUTCDay() + 6) % 7;
}
export function plannedActivity(item) {
  return item.kind === "other" && item.sport ? item.sport : weekActivities[item.kind];
}
export function buildWeeklyQuests(profile, week, readiness, day) {
  const schedule = sanitizeQuestWeek(week);
  const index = weekDayIndex(day);
  const current = schedule[index];
  const [base, food, recovery] = buildAdaptiveQuests(profile, readiness, day);
  if (!current || base.key === "pause") return [base, food, recovery];
  const goal = profile.goal_primary;
  const light = readiness !== "ready";
  const scheduled=weekSportUnits(current);
  const event=weekDayDescription(current);
  const label=plannedActivity(current);
  let today;
  if (current.kind === "recovery") {
    today = { key: "week-rest", title: "Dein geplanter Ruhetag", detail: "Heute brauchst du kein zusätzliches Training. Halte den Ruhetag frei und bereite in Ruhe deine nächste geplante Einheit vor." };
  } else if (current.kind === "flexible") {
    today = { key: "week-flexible", title: "Deinen nächsten Termin planen", detail: "Heute ist nichts fest eingetragen. Plane eine machbare Einheit für dein Ziel oder lass den Tag bewusst frei." };
  } else if (light) {
    today = { key: "week-light", title: "Heute ruhig bleiben", detail: event + " steht im Plan. Wenn du dich platt fühlst, kürze eine Einheit oder lass sie aus. Kein zusätzliches Workout." };
  } else if (scheduled.length>1) {
    today={key:"week-multiple",title:"Mehrere Einheiten geplant",detail:event+". Entscheide, welche Einheit heute Vorrang hat, und lass Zeit für Erholung dazwischen. Kein Extra-Workout nötig."};
  } else if (current.kind === "football") {
    const focus = goal === "ausdauer"
      ? "Achte im gewohnten Training auf dein Tempo und nutze vorgesehene Pausen."
      : goal === "kraft" || goal === "muskelaufbau"
        ? "Heute hat Fußball Vorrang. Lass schweres Krafttraining für die Beine weg."
        : "Wähle für deine übliche Einheit einen Technikfokus, zum Beispiel die Ballannahme.";
    today = { key: "week-football", title: "Fußball hat Vorrang", detail: event + ": " + focus + " Kein Extra-Workout nötig." };
  } else if (current.kind === "strength") {
    const focus = goal === "muskelaufbau" || goal === "kraft"
      ? "Notiere Gewicht und saubere Wiederholungen einer vertrauten Übung. Kein Zusatzsatz nötig."
      : goal === "ausdauer" || goal === "leistung"
        ? "Mach deine gewohnte Einheit kontrolliert und lass Reserven für deine nächste Sporteinheit."
        : "Achte bei einer vertrauten Übung auf ruhige, saubere Wiederholungen statt auf mehr Gewicht.";
    const footballTomorrow = weekSportUnits(schedule[(index+1)%7]).some(unit=>unit.kind==="football");
    today = { key: "week-strength", title: "Dein Krafttag", detail: event + ": " + focus + (footballTomorrow ? " Morgen ist Fußball. Plane heute kein zusätzliches hartes Beintraining ein." : "") };
  } else {
    today = { key: "week-other", title: label + " ist heute dran", detail: event + ": Such dir innerhalb deiner gewohnten Einheit einen Schwerpunkt. " +
      (goal === "ausdauer" ? "Achte auf ein gut kontrollierbares Tempo." : "Achte auf einen vertrauten Bewegungsablauf.") + " Kein zusätzliches Workout." };
  }
  return [today, food, recovery];
}
