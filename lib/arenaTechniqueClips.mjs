import { remainingHomeTechniqueClips } from "./arenaTechniqueRemainingHome.mjs";
import { remainingGymTechniqueClips } from "./arenaGymRemainingClips.mjs";
import { arenaGuideExpansionClips } from "./arenaGuideExpansion.mjs";
import { mobilityCardioRecoveryClips } from "./arenaTechniqueMobilityCardioRecovery.mjs";
import { gymTechniqueClips } from "./arenaGymClips.mjs";
import { bodyweightTechniqueClips } from "./arenaBodyweightClips.mjs";

// Original schematic side-view poses. Joint coordinates are design units, not prescribed angles.
// Coordinate order: head, shoulder, hip, elbow, hand, knee, heel, toe.
// For facing left, the head/foot orientation follows the view, not the athlete's side.
const squatStart = [[137,45],[132,74],[126,122],[143,101],[151,122],[129,156],[126,189],[149,192]];
const squatBottom = [[152,66],[140,91],[105,133],[162,108],[182,110],[147,149],[126,189],[149,192]];
const curlStart = [[120,45],[116,73],[116,124],[117,101],[121,133],[120,158],[114,189],[138,192]];
const curlTop = [[120,45],[116,73],[116,124],[117,101],[132,74],[120,158],[114,189],[138,192]];
const heelStart = [[126,45],[124,73],[123,125],[143,100],[168,101],[126,156],[124,189],[145,192]];
const heelTop = [[131,35],[129,63],[128,115],[148,96],[168,101],[132,147],[132,173],[145,192]];
const standStart = [[119,69],[113,94],[93,139],[123,119],[136,127],[132,141],[132,189],[155,192]];
const standTop = [[138,45],[135,73],[134,122],[137,100],[140,123],[137,157],[132,189],[155,192]];
const wallPushStart = [[142,51],[135,79],[117,126],[156,90],[181,89],[106,156],[91,189],[109,192]];
const wallPushEnd = [[167,58],[157,86],[127,132],[161,111],[181,89],[110,160],[91,189],[109,192]];
const bridgeStart = [[65,179],[88,182],[133,182],[107,190],[126,190],[158,141],[181,189],[202,192]];
const bridgeTop = [[65,179],[88,182],[133,151],[107,189],[127,190],[159,135],[181,189],[202,192]];
const hingeStart = [[135,45],[131,73],[124,121],[132,102],[134,123],[128,156],[124,189],[148,192]];
const hingeEnd = [[157,82],[137,100],[93,126],[156,121],[169,134],[128,156],[124,189],[148,192]];
const extensionStart = [[111,59],[108,85],[106,137],[114,112],[129,130],[148,140],[145,189],[167,192]];
const extensionTop = [[111,59],[108,85],[106,137],[114,112],[129,130],[148,140],[188,145],[199,132]];


const marchStart = [[137,45],[133,74],[130,124],[138,99],[147,120],[132,156],[130,189],[152,192]];
const marchKnee = [[137,45],[133,74],[130,124],[127,103],[135,122],[155,143],[139,170],[156,177]];
const wallSlideStart = [[149,51],[146,79],[135,124],[182,101],[182,72],[130,156],[120,189],[143,192]];
const wallSlideTop = [[149,51],[146,79],[135,124],[182,73],[182,44],[130,156],[120,189],[143,192]];
const ankleUp = [[111,59],[108,85],[106,137],[114,112],[129,130],[148,140],[176,174],[181,152]];
const ankleAway = [[111,59],[108,85],[106,137],[114,112],[129,130],[148,140],[176,174],[196,180]];

function clip(title,scene,start,end,labels,cues,options={}) {
  return {title,scene,poses:[start,end,start],labels,cues,facing:options.facing??"right",prop:options.prop??null,supportPose:options.supportPose??null};
}
const chairStand = clip("Aufstehen vom Stuhl","seatStand",standStart,standTop,
  ["Stabil sitzen","Aufstehen","Ruhig hinsetzen"],["Füße flach aufstellen. Oberkörper leicht nach vorn neigen.","Drück dich über beide Füße hoch. Knie folgen den Fußspitzen.","Schieb die Hüfte nach hinten und setz dich ohne Schwung."]);
const squat = clip("Kniebeuge","floor",squatStart,squatBottom,
  ["Aufrichten","Beugen","Hochdrücken"],["Stell die Füße stabil auf und richte den Blick nach vorn.","Schieb die Hüfte etwas nach hinten und beuge Knie und Hüfte nur so tief, wie es kontrolliert geht.","Drück dich aus dem ganzen Fuß wieder hoch."]);
const wallPush = clip("Wandliegestütz","frontWall",wallPushStart,wallPushEnd,
  ["Abstützen","Zur Wand","Wegdrücken"],["Hände etwa auf Brusthöhe an eine feste Wand setzen. Füße bleiben stehen.","Ellbogen beugen. Kopf, Rumpf und Beine bewegen sich als eine Linie zur Wand.","Drück dich ruhig zurück. Lass die Hüfte nicht durchhängen."]);
const bridge = clip("Glute Bridge","mat",bridgeStart,bridgeTop,
  ["Füße aufstellen","Becken heben","Langsam senken"],["Auf dem Rücken liegen. Knie beugen und beide Füße flach aufstellen.","Heb das Becken, bis Schulter, Hüfte und Knie ungefähr eine Linie bilden. Nicht ins Hohlkreuz drücken.","Senke das Becken kontrolliert; Kopf und Schultern bleiben auf der Matte."],{facing:"up"});
const calf = clip("Wadenheben mit Stütze","rail",heelStart,heelTop,
  ["Flach stehen","Fersen heben","Fersen senken"],["Stell dich auf beide Füße und nutze eine stabile Stütze.","Drück dich gerade über die Fußballen hoch. Nicht nach außen abkippen.","Senke beide Fersen langsam wieder ab."]);
const curl = (title,prop) => clip(title,"floor",curlStart,curlTop,
  ["Arme unten","Ellenbogen beugen","Langsam senken"],["Füße fest aufstellen. Oberarme hängen nah am Körper.","Beug die Ellenbogen, ohne die Oberarme vorzuschieben. Handgelenke bleiben gerade.","Senke das Gewicht ohne Schwung und ohne den Körper nach hinten zu lehnen."],{prop});
const hinge = clip("Hüftknick an der Wand","rearWall",hingeStart,hingeEnd,
  ["Stabil stehen","Hüfte zurück","Aufrichten"],["Mit kurzem Abstand rückwärts zur Wand stehen. Knie locker lassen.","Schieb das Gesäß zur Wand, während der Oberkörper nach vorn kippt. Rücken bleibt ruhig.","Drück dich über die Füße wieder in den Stand."]);
const extension = clip("Kniestrecken im Sitzen","seatKnee",extensionStart,extensionTop,
  ["Stabil sitzen","Knie strecken","Fuß senken"],["Setz dich aufrecht auf einen stabilen Stuhl und stell beide Füße auf.","Streck ein Knie langsam. Der Oberschenkel bleibt auf der Sitzfläche.","Senke den Fuß kontrolliert und wechsle dann das Bein."],{supportPose:extensionStart});

const march = clip("Lockeres Gehen auf der Stelle","floor",marchStart,marchKnee,
  ["Locker stehen","Knie leicht anheben","Absetzen und wechseln"],["Stell dich aufrecht hin und lass die Schultern locker.","Heb einen Fuß ein kleines Stück an. Die andere Seite trägt das Gewicht; kein Sprung.","Setz den Fuß leise ab und wechsle zum anderen Bein. Bleib bei einem ruhigen Tempo."],{supportPose:marchStart});
const wallSlide = clip("Schulterblattheben an der Wand","frontWall",wallSlideStart,wallSlideTop,
  ["Unterarme anlegen","Ein Stück hochschieben","In Ruhe zurück"],["Stell dich vor eine feste Wand und lege die Unterarme an.","Schiebe beide Unterarme angenehm weit nach oben. Rippen und Rumpf bleiben ruhig.","Führe die Unterarme kontrolliert zurück. Nichts erzwingen."]);
const ankle = clip("Sprunggelenke im Sitzen bewegen","seatKnee",ankleUp,ankleAway,
  ["Fußspitze zu dir","Fußspitze von dir weg","Wieder zu dir"],["Sitz stabil. Streck ein Bein leicht nach vorn und zieh die Fußspitze sanft zu dir.","Drück die Fußspitze ein kleines Stück von dir weg; Knie und Unterschenkel bleiben ruhig.","Kehre langsam zurück. Bewege nur das Sprunggelenk, dann wechsle das Bein."],{supportPose:extensionStart});

export const techniqueClips = Object.freeze({
  ...arenaGuideExpansionClips,
  ...remainingHomeTechniqueClips,
  ...remainingGymTechniqueClips,
  ...bodyweightTechniqueClips,
  ...gymTechniqueClips,
  ...mobilityCardioRecoveryClips,
  "bodyweight-01":wallPush,
  "bodyweight-06":squat,
  "bodyweight-12":bridge,
  "bodyweight-30":march,
  "gym-15":curl("Bizepscurl mit Kurzhanteln","dumbbell"),
  "chair-stand":chairStand,
  "supported-heel":calf,
  "biceps-water":curl("Bizepscurl mit Wasserflaschen","bottle"),
  "hip-hinge-wall":hinge,
  "chair-knee-extension":extension,
  "face-scart":wallSlide,
  "recovery-ankle":ankle,
});

export const TECHNIQUE_CLIP_MS = 4800;

export function getTechniqueClip(slug) {
  return Object.hasOwn(techniqueClips,slug) ? techniqueClips[slug] : null;
}

export function clipProgress(progress) {
  const clean = Number.isFinite(progress) ? Math.min(1,Math.max(0,progress)) : 0;
  if (clean < .2) return {from:0,to:1,amount:0,phase:0};
  if (clean < .48) return {from:0,to:1,amount:(clean-.2)/.28,phase:1};
  if (clean < .57) return {from:1,to:2,amount:0,phase:1};
  if (clean < .89) return {from:1,to:2,amount:(clean-.57)/.32,phase:2};
  return {from:1,to:2,amount:1,phase:2};
}

export function sampleTechniquePose(poses,progress,between) {
  const {from,to,amount,phase}=clipProgress(progress);
  const mid=between?.[from];
  const a=mid&&amount>=.5?mid:poses[from];
  const b=mid&&amount<.5?mid:poses[to];
  const t=mid?(amount<.5?amount*2:(amount-.5)*2):amount;
  const smooth=t*t*(3-2*t);
  return {phase,pose:a.map(([x,y],i)=>[
    x+(b[i][0]-x)*smooth,y+(b[i][1]-y)*smooth,
  ])};
}
