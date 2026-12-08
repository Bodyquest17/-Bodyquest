import {createQuestProofPreview,shiftQuestDay} from "./model.mjs";

const model=createQuestProofPreview();
const $=id=>document.getElementById(id);
const last=shiftQuestDay(model.today(),-1);
const possibleReasons={"date-unconfirmed":"Quest-Tag lässt sich nicht prüfen.","evidence-insufficient":"Der Nachweis reicht zur Prüfung nicht aus."};
const statusLabels={open:"Offen",pending:"Ausstehend",approved:"Angenommen",rejected:"Abgelehnt"};
const evidenceLabels={"fixture-photo":"Beispielfoto","fixture-training-summary":"Beispiel-Trainingsübersicht"};
let day=last, selection=null;
const actor=()=>$("actor").value;
function make(tag,text=""){
  const n=document.createElement(tag); n.textContent=text; return n;
}
function say(text,focus=false){$("message").textContent=text;if(focus)$("message").focus();}
const questDay = value => new Intl.DateTimeFormat("de-DE",{dateStyle:"full", timeZone:"UTC"}).format(new Date(value+"T12:00:00Z"));
const time = (value,zone)=>new Intl.DateTimeFormat("de-DE",{dateStyle:"medium",timeStyle:"short",timeZone:zone}).format(new Date(value));
function card(row){
  const n=make("article");
  n.append(make("h3",row.title),make("p","Quest-Tag: "+questDay(row.day)),make("mark",statusLabels[row.status]));
  if(row.submittedAt){
    n.append(make("p","Eingereicht: "+time(row.submittedAt,row.timeZone)+" ("+row.timeZone+")"));
    n.append(make("p","Nachweis: "+evidenceLabels[row.evidence]));
  }
  if(row.reviewedAt)n.append(make("p","Geprüft: "+time(row.reviewedAt,row.timeZone)+" ("+row.timeZone+")"));
  if(row.reason)n.append(make("p","Grund: "+possibleReasons[row.reason]));
  return n;
}
function closeProof(){
  selection=null;
  $("proof").hidden=true;
  $("proof").reset();
}
function renderHistory(){
  $("quest-day").value=day;
  $("quest-day").max=last;
  $("next").disabled=day>=last;
  const rows=model.days(actor(),day), list=$("quests");
  list.replaceChildren();
  if(!rows.length)list.append(make("p","Für diesen Tag ist keine eigene Quest hinterlegt."));
  for(const row of rows){
    const n=card(row);
    if(row.status==="open"){
      const b=make("button","Nachweis nachreichen");
      b.type="button";
      b.addEventListener("click",()=>{
        closeProof();selection=row;$("proof-day").textContent="Quest-Tag: "+questDay(row.day)+" ("+row.timeZone+")";
        $("proof").hidden=false;$("proof-title").focus();say("");
      });
      n.append(b);
    }
    list.append(n);
  }
}
function renderReview(){
  const rows=model.reviewQueue(actor()), list=$("queue");
  list.replaceChildren();
  if(!rows.length)list.append(make("p","Keine Testnachweise in der Prüfung."));
  for(const row of rows){
    const n=card(row);
    if(row.status==="pending"){
      const reason=make("select");
      reason.setAttribute("aria-label","Ablehnungsgrund");
      for(const [key,text] of [["","Ablehnungsgrund auswählen"],...Object.entries(possibleReasons)]){
        const o=make("option",text);o.value=key;reason.append(o);
      }
      const buttons=make("div");buttons.className="actions";
      for(const [label,decision] of [["Annehmen","approved"],["Ablehnen","rejected"]]){
        const b=make("button",label);b.type="button";
        b.addEventListener("click",()=>{
          const outcome=model.decide(actor(),{missionId:row.id,decision,reason:reason.value});
          if(!outcome.ok){say("Wähle für eine Ablehnung einen Grund.",true);return;}
          renderReview();
          say(decision==="approved"?"Nachweis angenommen. Keine XP gebucht.":"Nachweis abgelehnt. Keine XP gebucht.",true);
        });
        buttons.append(b);
      }
      n.append(reason,buttons);
    }
    list.append(n);
  }
}
function changeDay(next){
  closeProof();
  if(!shiftQuestDay(next,0)||next>=model.today()){
    $("quest-day").value=day;say("Wähle einen vergangenen Quest-Tag.",true);return;
  }
  day=next;renderHistory();say("");
}
$("previous").addEventListener("click",()=>changeDay(shiftQuestDay(day,-1)));
$("next").addEventListener("click",()=>changeDay(shiftQuestDay(day,1)));
$("quest-day").addEventListener("change",()=>changeDay($("quest-day").value));
$("actor").addEventListener("change",()=>{
  closeProof();say("");
  $("history").hidden=actor()==="reviewer";
  $("review").hidden=actor()!=="reviewer";
  // Do not retain another account's rendered rows or reasons in a hidden pane.
  $("queue").replaceChildren();
  $("quests").replaceChildren();
  if(actor()==="reviewer")renderReview();else renderHistory();
});
$("cancel").addEventListener("click",()=>{closeProof();$("quest-day").focus();});
$("proof").addEventListener("submit",event=>{
  event.preventDefault();
  if(!selection)return;
  const outcome=model.submit(actor(),{missionId:selection.id,day:selection.day,evidence:$("evidence").value,attested:$("attested").checked});
  if(!outcome.ok){say("Wähle einen Beispielnachweis und bestätige den Quest-Tag.",true);return;}
  closeProof();renderHistory();say("Eingereicht. Der Nachweis wartet auf die Prüfung.",true);
});
renderHistory();
