import test from "node:test";
import assert from "node:assert/strict";
import {makeArenaPlanSearchIndex,searchArenaPlans,isArenaStarterPlan} from "../lib/arenaPlanSearch.mjs";
const lift={id:"lift",label:"Oberkörper für den Einstieg",gear:"Kurzhanteln",labelled:"Schulterdrücken"};
const mobility={id:"mobility",label:"Hüfte & Gesäß",gear:"Stuhl",labelled:"Schmetterling"};
const cardio={id:"cardio",label:"Cardio ohne Sprünge",gear:"Freie Fläche",labelled:"Seitliche Schritte"};
const index=makeArenaPlanSearchIndex([lift,mobility,cardio],item=>[item.label,item.gear,item.labelled,undefined]);
test("plan search combines plan, equipment and exercise, matching accents and common queries",()=>{
  assert.deepEqual(searchArenaPlans(index,"Oberkoerper schulterdruecken"),[lift]);
  assert.deepEqual(searchArenaPlans(index,"upper body dumbbells"),[lift]);
  assert.deepEqual(searchArenaPlans(index,"Anfänger Kurzhanteln"),[lift]);
  assert.deepEqual(searchArenaPlans(index,"stuhl hüfte"),[mobility]);
  assert.deepEqual(searchArenaPlans(index,"no jumps schritte"),[cardio]);
  assert.deepEqual(searchArenaPlans(index,"matte nicht-vorhanden"),[]);
  assert.deepEqual(searchArenaPlans(index," · — "),[lift,mobility,cardio]);
});


test("starter filtering uses the authored difficulty only",()=>{
  for(const level of ["Einstieg","Sanft"]) assert.equal(isArenaStarterPlan({level}),true);
  for(const level of ["Basis bekannt","Technik sicher","Unbekannt",null]) assert.equal(isArenaStarterPlan({level,label:"Einstieg",minutes:5}),false);
  assert.equal(isArenaStarterPlan(null),false);
});
