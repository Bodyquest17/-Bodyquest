import {weekSportUnits} from "./weeklyQuestPlan.mjs";
import {dayDistance} from "./adaptiveQuests.mjs";

const dayMs=86_400_000;
const dateOnly=value=>{
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?time:null;
};
const iso=time=>new Date(time).toISOString().slice(0,10);

const variants={
  strength:[
    ["Technik unter Kontrolle","Wähle in einer ohnehin geplanten Einheit einen vertrauten Satz. Achte auf ruhige, saubere Wiederholungen und notiere einen Technikpunkt. Kein Zusatzsatz."],
    ["Fortschritt festhalten","Notiere nach einer gewohnten Krafteinheit Gewicht, saubere Wiederholungen und wie viel Reserve du hattest. Mehr Gewicht ist nicht nötig."],
    ["Den nächsten Satz besser machen","Wähle in einer geplanten Einheit eine bekannte Übung und setze einen konkreten Technikpunkt um. Notiere danach, was besser funktioniert hat."],
  ],
  endurance:[
    ["Tempo beherrschen","Halte in einer vorgesehenen Ausdauereinheit ein Tempo, in dem du noch ganze Sätze sprechen kannst. Notiere einmal, wie sich das Tempo angefühlt hat."],
    ["Gleichmäßig durchziehen","Beginne deine geplante Bewegung ruhig und halte ein Tempo, das du kontrollieren kannst. Notiere einen Hinweis, der dir beim nächsten Mal hilft."],
    ["Ruhig starten","Gib dir in einer vertrauten Ausdauereinheit bewusst Zeit zum Ankommen. Notiere danach, ob der ruhigere Start dir geholfen hat."],
  ],
  sport:[
    ["Ein Technikfokus pro Einheit","Such dir vor einer regulären Sporteinheit genau ein Technikdetail aus, etwa Ballannahme oder Beinarbeit. Notiere danach, was geklappt hat."],
    ["Spiel lesen statt Tempo erzwingen","Achte in deiner geplanten Einheit bewusst auf eine vertraute Spielsituation. Notiere eine gute Entscheidung und was du nächstes Mal versuchst."],
    ["Dein Training auswerten","Schreibe nach einer ohnehin geplanten Sporteinheit eine gelungene Aktion und einen konkreten nächsten Schritt auf. Kein Zusatztraining nötig."],
  ],
  routine:[
    ["Routine unter Alltagsdruck","Lege morgens eine konkrete Uhrzeit für Bewegung, eine geplante Mahlzeit oder Erholung fest. Setze den gewählten Punkt im Lauf des Tages um."],
    ["Eine Hürde weniger","Bereite etwas Konkretes für deine nächste geplante Einheit, Mahlzeit oder Pause vor. Miss den Erfolg am umgesetzten Schritt, nicht an Kalorien oder Gewicht."],
    ["Was funktioniert wirklich?","Wähle einen machbaren Punkt für Bewegung oder Erholung. Notiere abends knapp, was dir beim Dranbleiben geholfen hat."],
  ],
  food:[
    ["Planen statt verzichten","Plane für den Tag eine gewohnte, gut verträgliche Mahlzeit und setze sie um. Keine Kaloriengrenze und kein Fasten nötig."],
    ["Eine einfache Mahlzeit parat","Bereite eine gut verträgliche Mahlzeit oder eine passende Alternative vor. Ziel ist eine verlässliche Routine, nicht weniger zu essen."],
    ["Essensroutine im Alltag","Reserviere für eine Mahlzeit ein ruhiges Zeitfenster und nimm es dir tatsächlich. Nichts abwiegen und keine Mahlzeit auslassen."],
  ],
  recovery:[
    ["Erholung durchziehen","Plane heute eine bewusst ruhige Pause und halte sie ein. Es zählt auch ein kompletter Ruhetag; keine neue Belastung nötig."],
    ["Gute Grenzen setzen","Lege eine konkrete Zeit zum Abschalten fest und halte sie ein. Eine ausgelassene Einheit muss nicht nachgeholt werden."],
    ["Erholung ernst nehmen","Notiere, was dir heute beim Erholen geholfen hat. Plane genau diesen Schritt wieder ein, wenn er dir guttut."],
  ],
};
const levelTarget=n=>Number.isFinite(n)&&n>=16?4:Number.isFinite(n)&&n>=6?3:2;
function familyFor(goal){
  if(["muskelaufbau","kraft"].includes(goal)) return "strength";
  if(goal==="ausdauer") return "endurance";
  if(goal==="leistung") return "sport";
  if(["abnehmen","definieren","gewicht_halten"].includes(goal)) return "food";
  return "routine";
}
const workoutFamily=f=>["strength","endurance","sport"].includes(f);
const plannedFor=(family, kind)=>family==="strength"?kind==="strength":
  family==="endurance"||family==="sport"?["football","padel","boxing","other"].includes(kind):false;

export function getFeaturedWeeklyQuest(profile,week,today){
  const day=dateOnly(today); if(day===null)return null;
  const offset=(new Date(day).getUTCDay()+6)%7;
  const start=iso(day-offset*dayMs),end=iso(day+(6-offset)*dayMs);
  const rotateIndex=Math.floor(dayDistance("2020-01-06",start)/7);
  const level=typeof profile?.level==="number"&&Number.isFinite(profile.level)?Math.max(1,Math.trunc(profile.level)):1;
  let family=familyFor(profile?.goal_primary);
  const desired=levelTarget(level);
  const planned=Array.isArray(week)?week.slice(0,7).map((slot,index)=>weekSportUnits(slot).some(unit=>plannedFor(family,unit.kind))?index:-1).filter(i=>i>=0):[];
  if(typeof profile?.limitations==="string"&&!/^(?:\s*|keine(?: einschränkungen)?[.!]?|nein[.!]?|n\/a|none)$/i.test(profile.limitations.trim())) family="recovery";
  else if(workoutFamily(family)&&Array.isArray(week)&&planned.length<2) family="routine";
  const variant = ((rotateIndex % 3)+3)%3;
  const [title,detail]=variants[family][variant];
  const training=workoutFamily(family);
  const target=training && Array.isArray(week)?Math.min(desired,planned.length):desired;
  return {id:`${start}:${family}:${variant}`,start,end,title,detail,level,target,training,family,
    days:training&&Array.isArray(week)?planned:[0,1,2,3,4,5,6],offset};
}

export function sanitizeFeaturedQuestProgress(value,quest,today){
  if(!quest||value?.id!==quest.id||!Array.isArray(value.days)||dateOnly(today)===null)return [];
  return [...new Set(value.days.slice(0,7).filter(day=>dateOnly(day)!==null&&day>=quest.start&&day<=quest.end&&day<=today))].sort();
}

export function mayCheckFeaturedQuest(quest,readiness){
  return Boolean(quest&&quest.days.includes(quest.offset)&&(!quest.training||readiness!=="rest"));
}


const restOption=Object.freeze({
  id:"rest",label:"Ruhetag",title:"Pause bewusst einhalten",
  detail:"Heute zählt auch eine komplette Pause. Du musst nichts trainieren oder nachholen. Hake sie nur ab, wenn du möchtest.",
});
const prep={
  strength:["Krafteinheit vorbereiten","Wähle für deine nächste geplante Krafteinheit eine vertraute Übung und notiere einen Technikpunkt."],
  endurance:["Ausdauereinheit vorbereiten","Leg Strecke oder Gerät und eine passende Zeit für deine nächste geplante Einheit fest."],
  sport:["Sporttermin vorbereiten","Wähle einen Technikfokus für deinen nächsten Sporttermin und leg deine Ausrüstung bereit."],
  food:["Eine Mahlzeit vorbereiten","Schreib eine einfache Mahlzeit auf, die zu deinem Alltag passt, und prüfe, ob die Zutaten da sind."],
  recovery:["Eine Pause einplanen","Reserviere eine ruhige Zeit für heute oder morgen, ohne zusätzliche Belastung."],
  routine:["Eine Hürde entfernen","Bereite einen konkreten Schritt für deine nächste geplante Bewegung, Mahlzeit oder Pause vor."],
};

export function weeklyQuestOptions(quest,week,readiness) {
  if(!quest) return [];
  if(readiness==="rest"||week?.[quest.offset]?.kind==="recovery") return [restOption];
  const options=[];
  if(mayCheckFeaturedQuest(quest,readiness))
    options.push({id:"main",label:"Hauptaufgabe",title:quest.title,detail:quest.detail});
  const [title,detail]=prep[quest.family]??prep.routine;
  options.push({id:"prep",label:"Vorbereitung",title,detail:detail+
    (quest.level>=6?" Notiere auch einen Plan B, falls sich dein Tag ändert.":"")});
  options.push(restOption);
  return options;
}

export function weeklyQuestDates(quest) {
  const start=dateOnly(quest?.start);
  return start===null?[]:Array.from({length:7},(_,i)=>iso(start+i*dayMs));
}
