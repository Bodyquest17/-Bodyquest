import { arenaNewGymAnatomy } from "./arenaGymWorkoutRoster.mjs";
import { arenaGuideExpansionAnatomy } from "./arenaGuideExpansion.mjs";

export const muscleLabels = Object.freeze({
  chest:"Brust", delts:"Schultern", biceps:"Bizeps", triceps:"Trizeps", forearms:"Unterarme", hands:"Hände und Finger", feet:"Füße und Zehen",
  serratus:"Vordere Sägemuskeln", rotators:"Schulterrotatoren", core:"Bauch", sides:"Seitlicher Rumpf", upperback:"Oberer Rücken", lats:"Breiter Rücken", lowback:"Unterer Rücken",
  glutes:"Gesäß", abductors:"Seitliche Hüfte", quads:"Vordere Oberschenkel", adductors:"Innere Oberschenkel",
  hamstrings:"Hintere Oberschenkel", calves:"Waden", shins:"Schienbeinmuskulatur", hipflexors:"Hüftbeuger", neck:"Nacken",
});
export const muscleFilters = Object.freeze({
  all:"Alle Körperbereiche", chest:"Brust", back:"Rücken", shoulders:"Schultern", arms:"Arme",
  torso:"Bauch & Rumpf", legs:"Beine", hips:"Gesäß & Hüfte", neck:"Nacken",
});
const filterZones = {
  chest:["chest"], back:["upperback","lats","lowback"], shoulders:["delts","rotators","serratus"], arms:["biceps","triceps","forearms","hands"],
  torso:["core","sides"], legs:["quads","adductors","hamstrings","calves","shins","feet"], hips:["glutes","abductors","hipflexors"], neck:["neck"],
};

function targets(primary, secondary="", kind="training") {
  return Object.freeze({primary:primary.split(" ").filter(Boolean),secondary:secondary.split(" ").filter(Boolean),kind});
}
const push = targets("chest","triceps delts");
const squat = targets("quads glutes","adductors core");
const lunge = targets("quads glutes","abductors calves core");
const bridge = targets("glutes","hamstrings core");
const calf = targets("calves");
const pull = targets("lats","biceps upperback forearms");
const row = targets("upperback lats","biceps delts forearms");
const shoulderPress = targets("delts","triceps core");
const fly = targets("chest","delts");
const curl = targets("biceps","forearms");
const hamcurl = targets("hamstrings","calves");
const walk = targets("calves quads glutes","hamstrings shins core","movement");
const bike = targets("quads glutes","calves hamstrings","movement");
const lateralSteps = targets("abductors glutes quads","adductors calves core");
const bend = targets("glutes hamstrings","lowback core");
const stretch = (zones) => targets(zones,"","mobility");

const guide = {
  ...arenaGuideExpansionAnatomy,
  ...arenaNewGymAnatomy,
  "chair-stand":squat, "standing-hip":targets("abductors","core"), "standing-extension":targets("glutes","hamstrings core"),
  "supported-heel":calf, "balance-single":targets("abductors calves","core","movement"), "mini-squat":squat,
  "biceps-water":curl, "floor-press":push, "neutral-pull":pull, "cable-row-single":row,
  "cable-lateral":targets("delts","upperback"), "cable-hammer":curl, "leg-abduction":targets("abductors","glutes"),
  "face-scart":targets("delts upperback","core","movement"), "turn-chair":targets("sides","core","mobility"),
  "wall-calf":stretch("calves"), "ankle-circle":targets("calves shins","","mobility"), "arm-reach":stretch("sides lats"),
  "hip-hinge-wall":bend, "easy-walk":walk, "stationary-bike":bike, "low-step-touch":{...lateralSteps,kind:"movement"},
  elliptical:targets("quads glutes","calves hamstrings core","movement"), stairs:{...lunge,kind:"movement"},
  "knee-push-up":push, "seated-band-row":row, "tandem-walk":targets("calves abductors","core","movement"),
  "chair-knee-extension":targets("quads"), "cable-high-row":targets("upperback delts","biceps forearms"),
  "machine-biceps":curl, "machine-triceps":targets("triceps"), "machine-seated-row":row,
  "neck-turn-sitting":stretch("neck"), "quad-stretch-standing":stretch("quads"),
  "half-kneeling-hip-flexor":stretch("hipflexors"), "supine-hamstring":stretch("hamstrings"),
  "bike-outdoor-easy":bike, "dance-no-jumps":targets("quads calves glutes","abductors core","movement"),
  "aqua-walk":walk, "walk-jog-easy":walk, "recovery-walk":walk, "recovery-chest":stretch("chest"),
  "recovery-glute":stretch("glutes"), "recovery-ankle":stretch("calves shins"),
};
const bodyweight = [
  push,push,push,targets("triceps chest","delts core"),shoulderPress,
  squat,squat,lunge,lunge,targets("adductors quads glutes","core calves"),lunge,
  bridge,bridge,calf,calf,targets("core sides","delts glutes quads"),
  targets("sides","delts abductors core"),targets("core","hipflexors"),
  targets("core lowback","glutes delts"),targets("core","hipflexors"),targets("core"),
  targets("core hipflexors","delts quads triceps"),lunge,targets("quads","glutes core"),
  targets("lowback glutes","hamstrings upperback"),targets("upperback delts","lowback"),
  targets("core delts quads","triceps hipflexors"),targets("core","hipflexors quads"),
  lateralSteps,targets("hipflexors quads","calves core","movement"),
];
const gym = [
  push,push,push,fly,fly,pull,row,row,row,targets("delts upperback","biceps forearms"),
  shoulderPress,shoulderPress,targets("delts","upperback"),targets("delts upperback"),
  curl,curl,curl,targets("triceps"),targets("triceps"),squat,targets("quads"),hamcurl,hamcurl,
  squat,squat,bend,targets("glutes","hamstrings core"),calf,targets("core"),targets("sides core","delts"),
];
export function getArenaMuscles(slug) {
  if (Object.hasOwn(guide,slug)) return guide[slug];
  const match = /^(bodyweight|gym)-(0[1-9]|[12][0-9]|30)$/.exec(slug);
  return match ? (match[1]==="gym"?gym:bodyweight)[Number(match[2])-1] : undefined;
}
export function matchesArenaMuscle(slug, filter) {
  if (filter === "all") return true;
  if (!Object.hasOwn(filterZones,filter)) return false;
  return getArenaMuscles(slug)?.primary.some(zone=>filterZones[filter].includes(zone)) ?? false;
}
