// An isolated fixture, not an authorization layer or an app service.
// All decisions and timestamps stay in memory and disappear on reload.
const accounts = new Map([["athlete-a","athlete"],["athlete-b","athlete"],["reviewer","reviewer"]]);
const sampleProofs = new Set(["fixture-photo","fixture-training-summary"]);
export const previewTimeZone = "Europe/Berlin";
const assignment = (id, owner, day, title, status = "open") =>
  Object.freeze({id, owner, day, title, status, timeZone:previewTimeZone});
const sampleAssignments = [
  assignment("a-dec06-cardio","athlete-a","2026-12-06","20 Minuten zügig gehen"),
  assignment("a-dec06-accepted","athlete-a","2026-12-06","Mobility-Routine","approved"),
  assignment("a-dec05-strength","athlete-a","2026-12-05","Kraft-Mission im Gym"),
  assignment("a-nov30-recovery","athlete-a","2026-11-30","Regeneration einplanen"),
  assignment("a-today","athlete-a","2026-12-07","Heutige Mission"),
  assignment("a-future","athlete-a","2026-12-08","Künftige Mission"),
  assignment("b-dec06","athlete-b","2026-12-06","Tagesquest von Testkonto B"),
];

export function localQuestDate(instant, timeZone) {
  const d = new Date(instant);
  if (!Number.isFinite(d.getTime())) throw new TypeError("invalid instant");
  const parts = new Intl.DateTimeFormat("en", {timeZone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);
  return ["year","month","day"].map(type=>parts.find(p=>p.type===type)?.value).join("-");
}

export function shiftQuestDay(value, delta) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isInteger(delta)) return null;
  const d = new Date(value+"T00:00:00.000Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10)!==value) return null;
  d.setUTCDate(d.getUTCDate()+delta);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0,10) : null;
}

const result = (ok, code) => ({ok,code});
const rejections = new Set(["date-unconfirmed","evidence-insufficient"]);
export function createQuestProofPreview({clock = () => "2026-12-07T08:15:00.000Z"} = {}) {
  const proofs = new Map();
  const byId = new Map(sampleAssignments.map(x=>[x.id,x]));
  const today = () => localQuestDate(clock(),previewTimeZone);
  const old = (entry, instant = clock()) => entry.day < localQuestDate(instant,entry.timeZone);
  const visibleRow = x => {
    const saved=proofs.get(x.id);
    return {id:x.id,day:x.day,timeZone:x.timeZone,title:x.title,status:saved?.status??x.status,
      submittedAt:saved?.submittedAt??null,reviewedAt:saved?.reviewedAt??null,reason:saved?.reason??null,
      evidence:saved?.evidence??null};
  };
  return Object.freeze({
    today,
    days(actor, day) {
      if(accounts.get(actor)!=="athlete" || !shiftQuestDay(day,0) || day>=today())return [];
      return sampleAssignments.filter(x=>x.owner===actor&&x.day===day&&old(x)).map(visibleRow);
    },
    submit(actor,{missionId,day,evidence,attested} = {}) {
      if(accounts.get(actor)!=="athlete")return result(false,"not-available");
      const x=byId.get(missionId), now=clock();
      if(!x || x.owner!==actor || x.day!==day || !old(x,now))return result(false,"not-available");
      if(x.status!=="open" || proofs.has(x.id))return result(false,"already-submitted");
      if(!sampleProofs.has(evidence) || attested!==true)return result(false,"confirm-evidence");
      proofs.set(x.id,{status:"pending",evidence,submittedAt:new Date(now).toISOString(),reviewedAt:null,reason:null});
      return result(true,"submitted");
    },
    reviewQueue(actor) {
      if(accounts.get(actor)!=="reviewer")return [];
      return [...proofs.keys()].map(id=>visibleRow(byId.get(id)));
    },
    decide(actor,{missionId,decision,reason} = {}) {
      const row=proofs.get(missionId);
      if(accounts.get(actor)!=="reviewer" || !row || row.status!=="pending")return result(false,"not-available");
      if(decision!=="approved" && (decision!=="rejected" || !rejections.has(reason)))return result(false,"review-reason");
      const time=new Date(clock());
      if(!Number.isFinite(time.getTime())||time.getTime()<Date.parse(row.submittedAt))return result(false,"not-available");
      proofs.set(missionId,{...row,status:decision,reviewedAt:time.toISOString(),reason:decision==="rejected"?reason:null});
      return result(true,decision);
    }
  });
}
