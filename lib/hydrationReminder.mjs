export function isReminderTime(value) {
  return typeof value === "string" && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(value);
}
const pad = n => String(n).padStart(2,"0");
export function localReminderDay(date) {
  return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
}
export function hydrationIsDue(settings, now) {
  if (!settings?.enabled || !isReminderTime(settings.time)) return false;
  const [hours,minutes]=settings.time.split(":").map(Number);
  return settings.dismissed !== localReminderDay(now) && now.getHours()*60+now.getMinutes() >= hours*60+minutes;
}
function dateTime(date) {
  return localReminderDay(date).replace(/-/g,"")+`T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}
export function hydrationCalendar(time, now, uid) {
  if (!isReminderTime(time) || !/^[a-z0-9-]{8,64}$/i.test(uid)) return null;
  const [hours,minutes]=time.split(":").map(Number);
  const start = new Date(now);
  start.setHours(hours,minutes,0,0);
  if (start <= now) start.setDate(start.getDate()+1);
  const end = new Date(start.getTime()+5*60000);
  const stamp=now.toISOString().replace(/[-:]|\.\d{3}/g,"");
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//BodyQuest//Water Reminder//DE","CALSCALE:GREGORIAN","BEGIN:VEVENT",
    `UID:${uid}@bodyquest`,`DTSTAMP:${stamp}`,`DTSTART:${dateTime(start)}`,`DTEND:${dateTime(end)}`,
    "RRULE:FREQ=DAILY","SUMMARY:BodyQuest - Zeit zum Trinken","TRANSP:TRANSPARENT","BEGIN:VALARM","ACTION:DISPLAY",
    "TRIGGER:PT0M","DESCRIPTION:BodyQuest - Zeit zum Trinken","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
}
