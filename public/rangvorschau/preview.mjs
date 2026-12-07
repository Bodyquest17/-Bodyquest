import {bands,threshold,simulate} from "./ladder.mjs";
const fmt=new Intl.NumberFormat("de-DE");
const xp=document.querySelector("#xp"), result=document.querySelector("#result");
function show(){
  const data=xp.value.trim()===""?null:simulate(xp.valueAsNumber);
  result.textContent=!data?"Bitte gültige ganze Beispiel-XP eingeben.":data.level===100
    ?`Level 100 · ${data.rank}. Höchstlevel der Vorschau erreicht.`
    :`Level ${data.level} · ${data.rank} · ${data.percent} % bis Level ${data.level+1}. Noch ${fmt.format(data.remaining)} XP.`;
}
for(const {name,from,to} of bands){
  const button=document.createElement("button");
  button.type="button";button.textContent=name;
  button.addEventListener("click",()=>{xp.value=String(threshold(from));show();});
  document.querySelector("#samples").append(button);
  const row=document.createElement("tr");
  const heading=document.createElement("th");
  heading.scope="row";heading.textContent=name;row.append(heading);
  for(const entry of [`${from}–${to}`,fmt.format(threshold(from))]){
    const cell=document.createElement("td");
    cell.textContent=entry;row.append(cell);
  }
  document.querySelector("#ranges").append(row);
}
xp.addEventListener("input",show);
show();
