import { arenaLocalNameTerms } from "./arenaExerciseName.mjs";

const aliases = [
  [/liegestutz|push ?ups?/, "liegestuetz pushup pushups"],
  [/kniebeug|squats?/, "kniebeugen squat squats"],
  [/ausfallschritt|lunges?/, "ausfallschritt ausfallschritte lunge lunges"],
  [/unterarmstutz/, "unterarmstuetz plank frontplank"],
  [/seitstutz|side plank/, "seitstuetz side plank sideplank"],
  [/bankdruck|bench press/, "bankdruecken bench press"],
  [/kreuzheb|deadlift/, "kreuzheben deadlift"],
  [/glute bridge/, "beckenheben hufte heben huefte"],
  [/rudern|rows?/, "rudern row rows"],
];
// Common alternative names for the same catalog movement, not broad muscle-group synonyms.
const movementNames = Object.freeze({
  "bodyweight-16":"front plank rumpfstütz", "bodyweight-17":"side plank",
  "bodyweight-18":"käfer toter käfer", "bodyweight-19":"diagonalstrecken vierfüßler diagonal",
  "bodyweight-22":"bergsteiger mountain climber", "bodyweight-24":"wandsitz wall sit",
  "bodyweight-27":"bärengang baerengang bear crawl",
  "gym-03":"incline dumbbell press schrägbank", "gym-04":"pec deck brustfly",
  "gym-06":"lat pulldown lat pull down", "gym-20":"leg press",
  "gym-21":"leg extension", "gym-22":"seated leg curl", "gym-23":"lying leg curl",
  "gym-26":"romanian deadlift rdl", "gym-28":"calf raises calf raise",
  "calisthenics-pull-up":"pullup pullups pull up pull ups",
  "calisthenics-scapular-pull":"scapular pullup scapular pull up",
  "calisthenics-low-bar-row":"inverted row australian pullup australian pull up",
  "calisthenics-parallel-bar-dip":"dips parallel bar dip parallel bars",
  "calisthenics-hanging-knee-raise":"hanging knee raise hanging knee raises knee raise",
  "calisthenics-tuck-support":"tuck sit tuck support tuck l sit",
  "single-suitcase-carry":"suitcase carry",
  "stationary-bike":"stationary bike exercise bike standfahrrad",
  "cardio-rowing-ergometer":"rudermaschine rowing machine rowing ergometer",
  "cardio-basic-jump-rope":"jump rope skipping seilsprung",
  "mobility-cat-cow":"cat cow katzenbuckel kuh",
  "mobility-thread-needle":"thread the needle nadel einfädeln nadel einfaedeln",
  "recovery-soft-ball-sole":"massageball fußsohle fusssohle",
  "gym-machine-single-leg-press":"single leg press einbein unilateral",
  "gym-incline-bench-rear-fly":"rear delt fly chest supported reverse fly hintere schulter schraegbank",
  "gym-lying-single-leg-curl":"single leg curl unilateral leg curl lying hamstring curl",
  "home-supported-single-leg-squat-tap":"single leg squat touchdown einbeinkniebeuge",
  "home-supported-bent-knee-calf-raise":"soleus raise bent knee calf raise",
  "home-band-press-standing":"standing band chest press banddruck",
  "calisthenics-foot-assisted-pullup":"assisted pull up pullup klimmzug mit fusshilfe",
  "calisthenics-tuck-l-hang":"tuck l hang hanging hold",
  "mobility-assisted-front-arm-lift":"assisted shoulder flexion armheben schulterflexion",
  "mobility-unloaded-wrist-bend":"wrist flexion extension handgelenkmobilitaet",
  "cardio-shadowboxing-no-contact":"shadowboxing shadow boxing fitnessboxen",
  "cardio-pool-easy-front-crawl":"schwimmen freestyle swimming front crawl",
  "recovery-seated-supported-breathing":"breathing seated atementspannung",
  "gym-close-grip-bench-press":"close grip bench press eng enges bankdrücken",
  "gym-standing-barbell-curl":"barbell curl langhantelcurl",
  "gym-two-kettlebell-front-squat":"double kettlebell front squat frontkniebeuge kugelhantel",
  "home-lateral-mini-band-walk":"lateral band walk mini band seitlich",
  "home-bent-knee-hip-extension":"donkey kick quadruped hip extension vierfüßler",
  "home-standing-resistance-band-row":"standing tubing row resistance band rudern im stand",
  "calisthenics-underhand-chin-up":"chinup chin up untergriff klimmzug",
  "calisthenics-offset-pushup":"offset push up staggered pushup versetzt",
  "mobility-side-to-side-wrist":"wrist radial ulnar deviation handgelenk seitneigung",
  "mobility-forearm-wall-slide":"wall slide wandgleiten unterarm schulter",
  "cardio-nordic-walking":"nordic walk stockgehen walking poles",
  "cardio-figure-eight-walk":"figure eight walk acht achterlauf richtungswechsel",
  "recovery-seated-calf-stretch-strap":"calf stretch strap gurt wadendehnung",
  "recovery-seated-towel-toe-curl":"towel toe curl handtuch zehen",
  "recovery-neck-gentle-diagonal-gaze":"levator scapulae stretch nacken diagonal",
});
const equipmentAliases = [
  [/kurzhantel(?:n)?/, "dumbbell dumbbells"], [/langhantel/, "barbell"],
  [/kabelzug|seilzug/, "cable machine pulley"], [/trainingsband|widerstandsband/, "resistance band fitnessband theraband"],
  [/medizinball/, "medizin ball medicine ball med ball medball"],
  [/klimmzugstange/, "pullup bar pull up bar"], [/parallelholme|parallettes/, "parallel bars parallettes"],
];
function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/ß/g, "ss").normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function matchesArenaExercise(item, query, language) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  if (typeof item.slug==="string"&&normalize(query)===normalize(item.slug)) return true;
  const name = normalize(item.name);
  const related = aliases.flatMap(([cue, terms]) => cue.test(name) ? [terms] : []);
  const categoryName = normalize(item.category);
  const categoryAliases = {bodyweight:"zuhause daheim bodyweight",zuhause:"zuhause daheim bodyweight",
    gym:"gym fitnessstudio",cardio:"cardio ausdauer",mobilitat:"mobilität mobility",regeneration:"regeneration recovery"};
  const category = Object.hasOwn(categoryAliases,categoryName) ? categoryAliases[categoryName] : item.category;
  const equipment = normalize(item.equipment);
  const relatedEquipment = equipmentAliases.flatMap(([cue,terms])=>cue.test(equipment)?[terms]:[]);
  const alternateName = Object.hasOwn(movementNames,item.slug) ? movementNames[item.slug] : "";
  const gear = /eigengewicht|kein gerat|ohne gerat/.test(normalize(item.equipment)) ? "ohne gerate ohne geraete" : "";
  const fields = [name, item.muscle, item.equipment, item.difficulty, category, gear, alternateName, ...related, ...relatedEquipment, ...arenaLocalNameTerms(item, language)];
  const haystack = normalize(fields.join(" "));
  return words.every(word => haystack.includes(word) || haystack.includes(word.replace(/([aou])e/g, "$1")));
}
