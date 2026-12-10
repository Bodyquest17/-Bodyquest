import { arenaVariedGuideMoves } from "./arenaVariedGuideMoves.mjs";
import { arenaEverydayGuideMoves } from "./arenaEverydayGuideMoves.mjs";
import { arenaPracticalGuideMoves } from "./arenaPracticalGuideMoves.mjs";
import { arenaCalisthenicsFreshMoves } from "./arenaCalisthenicsFreshMoves.mjs";
import { arenaGuideVariety } from "./arenaGuideVariety.mjs";
import { arenaGymFreshMoves } from "./arenaGymFreshMoves.mjs";
import { arenaHomeFreshMoves } from "./arenaHomeFreshMoves.mjs";

// Original three-phase drawings. Coordinates are schematic, not prescribed joint angles.
// Index: head, shoulder, hip, elbow, hand, knee, heel, toe.
const edit=(pose,points)=>pose.map((point,index)=>points[index]??point);
const trip=(a,b,c=a)=>[a,b,c];
const standing=[[129,45],[125,74],[124,123],[130,100],[132,128],[127,157],[125,189],[148,194]];
const seat=[[117,53],[111,83],[112,138],[122,108],[135,132],[151,140],[149,189],[171,194]];
const floor=[[65,179],[88,182],[130,182],[106,191],[126,191],[157,141],[181,190],[202,194]];
const front=[[130,47],[117,76],[121,126],[108,103],[111,130],[114,156],[114,190],[104,195]];
const farFront=[[130,47],[143,76],[139,126],[152,103],[149,130],[146,156],[146,190],[156,195]];
const frontSeat=[[130,55],[117,85],[122,138],[109,111],[108,135],[110,153],[110,192],[101,196]];
const farSeat=[[130,55],[143,85],[138,138],[151,111],[152,135],[150,153],[150,192],[159,196]];
const four=[[167,100],[149,116],[107,118],[153,151],[158,194],[104,190],[70,191],[60,194]];
const side=[[65,178],[88,179],[125,181],[108,188],[126,191],[158,167],[190,189],[204,193]];
const stool=["M91 196v-55h75v55M91 143v-65"];
const acrossChair=["M97 196v-52h66v52M96 143V96h68v48"];
const sources = {
  chair:"https://www.uhsussex.nhs.uk/resources/chair-exercises-with-seated-arm-exercises/",
  squeeze:"https://www.dynamichealth.nhs.uk/help-and-advice/hip-pain/hip-adductor-strains-and-tendinopathies/",
  hips:"https://www.cuh.nhs.uk/patient-information/hip-strengthening-exercises/",
  core:"https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851",
  opens:"https://www.southtees.nhs.uk/resources/arm-openings/",
  shoulder:"https://www.worcsacute.nhs.uk/leaflets/upper-limb-exercise/",
  pelvis:"https://www.southtees.nhs.uk/resources/pelvic-tilt/",
  circles:"https://www.kingstonandrichmond.nhs.uk/patients-and-families/patient-leaflets/home-exercise-programme-falls-prevention",
  lift:"https://www.nasm.org/resource-center/exercise-library/kettlebell-deadlift",
  carry:"https://www.acefitness.org/continuing-education/certified/september-2025/8951/a-pro-s-guide-to-muscle-mechanics-the-shoulders/",
  pull:"https://www.acefitness.org/resources/everyone/exercise-library/191/pull-ups/",
  pullProgressions:"https://www.nasm.org/resource-center/blog/training/chin-ups-vs-pull-ups-the-difference-the-benefits-muscles-worked",
  invertedRow:"https://www.nasm.org/resource-center/exercise-library/inverted-push-up",
  clinic:"https://www.cuh.nhs.uk/patient-information/home-exercise-programme/",
};
const entry = (slug,name,category,muscle,equipment,anatomy,scene,poses,labels,cues,options={})=>{
  const {reference,...drawing}=options;
  return {
    exercise:{slug,name,category,muscle,equipment,instructions:cues.slice(0,2).join(" "),cue:cues[2],...(reference?{source:sources[reference]}:{})},
    anatomy:{primary:anatomy[0].split(" "),secondary:(anatomy[1]??"").split(" ").filter(Boolean),kind:anatomy[2]??"training"},
    clip:{title:name,scene,poses,labels,cues,facing:"right",prop:null,supportPose:null,...drawing},
  };
};
const a=entry("chair-heel-toe","Fersen und Zehen im Sitzen heben","Zuhause","Waden und Schienbeine","Stabiler Stuhl",["calves shins","","movement"],"floor",
  trip(seat,edit(seat,{6:[155,175]}),edit(seat,{7:[169,179]})),
  ["Füße flach aufstellen","Fersen heben","Dann die Fußspitzen heben"],
  ["Sitz aufrecht. Stell beide Füße zunächst flach auf.","Hebe beide Fersen, während die Ballen den Boden berühren.","Setz die Fersen ab und hebe die Fußspitzen. Knie und Oberkörper bleiben ruhig."],
  {equipmentPaths:stool,betweenPoses:[null,seat],reference:"chair"});
const b=entry("chair-hip-march","Knieheben im Sitzen","Zuhause","Vordere Hüfte","Stabiler Stuhl",["hipflexors","core","movement"],"floor",
  trip(seat,edit(seat,{5:[152,119],6:[151,167],7:[172,170]})),
  ["Aufrecht sitzen","Ein Knie anheben","Absetzen und wechseln"],
  ["Sitz aufrecht, beide Füße flach. Halte dich bei Bedarf am Sitz fest.","Hebe ein gebeugtes Knie ein kleines Stück an, ohne dich zurückzulehnen.","Setz den Fuß langsam ab und wechsle. Wähle eine Höhe, bei der du aufrecht bleibst."],
  {equipmentPaths:stool,supportPose:seat,reference:"chair"});
const c=entry("chair-pillow-squeeze","Kissen zwischen den Knien drücken","Zuhause","Innere Oberschenkel","Stuhl und weiches Kissen",["adductors","core"],"floor",
  trip(frontSeat,edit(frontSeat,{5:[119,153]})),
  ["Kissen platzieren","Knie sanft zusammenführen","Spannung lösen"],
  ["Stell beide Füße auf und lege ein weiches Kissen zwischen deine Knie.","Drück die Knie sanft gegen das Kissen. Bleib stabil auf dem Stuhl.","Löse den Druck langsam. Atme weiter und press nicht mit maximaler Kraft."],
  {facing:"front",farPoses:trip(farSeat,edit(farSeat,{5:[141,153]})),equipmentPaths:acrossChair,pad:"knees",reference:"squeeze"});
const curlStand=edit(standing,{3:[143,98],4:[174,101],5:[131,156]});
const d=entry("supported-knee-curl","Beinbeugen im Stand mit Stütze","Zuhause","Hintere Oberschenkel","Stuhl oder feste Stütze",["hamstrings","calves core"],"rail",
  trip(curlStand,edit(curlStand,{6:[96,161],7:[94,175]})),
  ["Stabil festhalten","Das freie Knie beugen","Langsam absenken"],
  ["Halte dich fest und verteile das Gewicht sicher auf dem Standbein.","Beuge das freie Knie, sodass die Ferse zum Gesäß wandert. Der Oberschenkel bleibt ungefähr unter der Hüfte.","Senke den Fuß kontrolliert und wechsle. Dreh das Becken dabei nicht mit."],
  {supportPose:curlStand,reference:"clinic"});
const slider=[[65,179],[88,181],[130,154],[103,191],[118,192],[161,140],[179,191],[195,191]];
const e=entry("hamstring-slider","Beinbeugen mit Gleitpads","Zuhause","Hintere Oberschenkel und Gesäß","Zwei geeignete Gleitpads",["hamstrings","glutes core"],"mat",
  trip(slider,edit(slider,{2:[133,158],5:[178,164],6:[211,191],7:[227,192]})),
  ["Fersen auf die Pads","Fersen langsam wegschieben","Pads wieder heranziehen"],
  ["Leg dich auf den Rücken und stell beide Fersen auf Gleitpads. Heb das Becken ein wenig.","Schieb die Fersen langsam von dir weg. Lass die Knie nur so weit strecken, wie du die Hüfte ruhig halten kannst.","Zieh beide Fersen zurück und senk das Becken nach dem Satz ab. Beginne mit einem kurzen Weg."],
  {pad:"heels"});
const clamStart=edit(side,{3:[74,187],4:[58,187],5:[154,159],6:[180,189],7:[197,193]});
const f=entry("side-lying-clam","Muschel in Seitenlage","Zuhause","Seitliches Gesäß","Matte",["abductors glutes","sides"],"mat",
  trip(clamStart,edit(clamStart,{5:[143,139]})),
  ["Seitlich hinlegen","Oberes Knie öffnen","Knie wieder schließen"],
  ["Leg dich seitlich hin und beuge beide Knie. Die Füße liegen übereinander.","Hebe das obere Knie, ohne dass sich die Füße trennen oder das Becken nach hinten rollt.","Schließ die Knie ruhig. Lass die Bewegung klein, wenn du sonst mit dem Becken ausweichst."],
  {facing:"up",farPoses:trip(edit(clamStart,{5:[155,168]}),edit(clamStart,{5:[155,168]})),reference:"hips"});
const g=entry("supine-heel-slide","Ferse in Rückenlage vor- und zurückschieben","Mobilität","Knie und Hüfte","Matte, glatte Unterlage",["hamstrings quads","core","mobility"],"mat",
  trip(edit(floor,{5:[174,174],6:[204,191],7:[222,190]}),floor),
  ["Ferse am Boden","Ferse heranschieben","Bein wieder lang machen"],
  ["Leg dich auf den Rücken und lass eine Ferse auf der Unterlage gleiten.","Schieb die Ferse zum Gesäß, bis das Knie angenehm gebeugt ist. Die Hüfte bleibt gerade.","Schieb die Ferse wieder weg. Heb das Bein nicht ab und wechsle anschließend."],
  {facing:"up",supportPose:floor,reference:"clinic"});
const scap=edit(four,{1:[153,121],3:[155,155]});
const h=entry("kneeling-scapula-press","Schulterblatt-Stütz im Vierfüßler","Zuhause","Vordere Sägemuskeln und Schultergürtel","Matte",["serratus","core delts"],"mat",
  trip(scap,edit(scap,{0:[167,94],1:[150,112],3:[154,150]})),
  ["Hände und Knie aufsetzen","Boden wegdrücken","Schulterblätter wieder annähern"],
  ["Stell Hände unter die Schultern und Knie unter die Hüften. Die Ellenbogen bleiben lang.","Drück die Hände sanft in die Matte, sodass sich der obere Rücken leicht hebt.","Lass den Brustkorb wieder ein Stück sinken, ohne die Ellenbogen zu beugen oder ins Hohlkreuz zu fallen."],
  {reference:"carry"});
const i=entry("quadruped-wrist-load","Handgelenke im Vierfüßler mobilisieren","Mobilität","Unterarme und Handgelenke","Matte",["forearms","delts","mobility"],"mat",
  trip(four,edit(four,{0:[184,102],1:[164,120],2:[120,121],3:[161,154]})),
  ["Handflächen ablegen","Gewicht minimal vorverlagern","Wieder entlasten"],
  ["Setz Hände und Knie auf. Die Finger zeigen nach vorn, Hände und Finger bleiben am Boden.","Schieb Schultern und Becken ein kleines Stück vor, bis du einen leichten Zug bemerkst.","Geh wieder zurück und entlaste die Hände. Bei unangenehmem Druck oder Schmerzen abbrechen."]);
const j=entry("quadruped-hip-rock","Hüfte im Vierfüßler nach hinten führen","Mobilität","Hüfte und Rücken","Matte",["glutes lowback","core","mobility"],"mat",
  trip(four,edit(four,{0:[147,128],1:[132,133],2:[78,158],3:[147,164]})),
  ["Vierfüßlerstand","Becken nach hinten schieben","In den Vierfüßler zurück"],
  ["Knie dich auf eine Matte und stütz dich mit beiden Händen ab. Lass den Nacken lang.","Schieb das Becken langsam in Richtung der Fersen, während die Hände liegen bleiben.","Komm wieder nach vorn. Halte einen Abstand zum Endpunkt, wenn die Knie unangenehm belastet werden."],
  {reference:"core"});
const openSide=edit(side,{3:[113,167],4:[139,160]});
const k=entry("side-lying-book","Brustkorb in Seitenlage öffnen","Mobilität","Brustwirbelsäule und Brust","Matte und kleines Kissen",["upperback chest","sides","mobility"],"mat",
  trip(openSide,edit(openSide,{0:[65,175],1:[85,170],3:[70,146],4:[48,138]})),
  ["Seitlich liegen","Oberen Arm öffnen","Arme wieder zusammenführen"],
  ["Leg dich auf die Seite und stütze das obere, gebeugte Knie mit einem Kissen. Führe die Arme nach vorn.","Öffne den oberen Arm zur gegenüberliegenden Seite. Blick und Brustkorb dürfen der Hand folgen, das Becken bleibt liegen.","Komm ohne Schwung zurück und wechsle die Seite. Die Hand muss nicht bis zum Boden reichen."],
  {facing:"up",farPoses:trip(openSide,openSide),betweenPoses:[edit(openSide,{3:[88,143],4:[89,119]}),edit(openSide,{3:[88,143],4:[89,119]})],reference:"opens"});
const armsDown=edit(floor,{3:[110,181],4:[133,182]});
const l=entry("supine-arm-reach","Arme in Rückenlage nach oben führen","Mobilität","Schultern und breiter Rücken","Matte",["delts lats","core","mobility"],"mat",
  trip(armsDown,edit(armsDown,{3:[66,156],4:[48,137]})),
  ["Arme neben dem Körper","Arme in einem Bogen heben","Langsam zurückführen"],
  ["Leg dich mit aufgestellten Füßen auf den Rücken. Die Arme liegen zunächst neben dem Körper.","Führe beide Arme in einem angenehmen Bogen über die Brust in Richtung Kopf. Lass die Rippen ruhig.","Senke die Arme kontrolliert. Verkleinere den Bogen, wenn du im Rücken ausweichst."],
  {facing:"up",betweenPoses:[edit(armsDown,{3:[88,153],4:[90,124]}),edit(armsDown,{3:[88,153],4:[90,124]})],reference:"shoulder"});
const m=entry("recovery-pelvic-tilt","Becken sanft kippen in Rückenlage","Regeneration","Bauch und Becken","Matte",["core lowback","glutes","mobility"],"mat",
  trip(edit(floor,{2:[127,178]}),edit(floor,{2:[131,185]})),
  ["Füße aufstellen","Becken leicht nach hinten kippen","In neutraler Lage entspannen"],
  ["Leg dich auf den Rücken. Stell die Füße auf und lass den Rücken in seiner bequemen Ausgangslage.","Kipp das Becken leicht nach hinten, bis der untere Rücken näher zur Matte kommt. Das Gesäß bleibt liegen.","Löse die Bewegung beim nächsten Atemzug. Nur wenige Zentimeter bewegen, nicht ins Hohlkreuz drücken."],
  {facing:"up",reference:"pelvis"});
const rollUp=edit(front,{1:[117,69],3:[105,99],4:[109,123]});
const rollBack=edit(front,{1:[117,76],3:[104,101],4:[108,129]});
const rollLow=edit(front,{1:[117,82],3:[109,106],4:[111,132]});
const rollForward=edit(front,{1:[122,75],3:[111,101],4:[114,127]});
const rollFar=pose=>pose.map(([x,y])=>[260-x,y]);
const n=entry("recovery-shoulder-roll","Schultern langsam kreisen","Regeneration","Schultergürtel","Kein Gerät",["upperback delts","neck","mobility"],"floor",
  trip(rollUp,rollLow,rollUp),
  ["Schultern sanft heben","Nach hinten und unten kreisen","Locker weiteratmen"],
  ["Stell dich aufrecht hin. Heb beide Schultern ein kleines Stück an.","Führe sie in einem langsamen Kreis nach hinten und unten. Die Arme hängen locker.","Kehre über vorn zurück und wechsle die Richtung. Der Kopf bleibt ruhig."],
  {facing:"front",farPoses:trip(rollFar(rollUp),rollFar(rollLow),rollFar(rollUp)),betweenPoses:[rollBack,rollForward],farBetweenPoses:[rollFar(rollBack),rollFar(rollForward)],reference:"circles"});
const hipSit=edit(frontSeat,{2:[120,171],3:[98,131],4:[91,191],5:[106,162],6:[103,193],7:[95,196]});
const hipFar=edit(farSeat,{2:[140,171],3:[162,131],4:[166,191],5:[153,166],6:[157,193],7:[165,196]});
const o=entry("seated-hip-rotation-switch","Hüftrotation im Sitzen: Knie von Seite zu Seite","Mobilität","Hüftrotatoren und seitliches Gesäß","Matte",["glutes abductors","core","mobility"],"floor",
  trip(hipSit,edit(hipSit,{5:[86,176]}),edit(hipSit,{5:[132,169]})),
  ["Mit gebeugten Knien sitzen","Knie sanft zu einer Seite","Über die Mitte wechseln"],
  ["Sitz mit gebeugten Knien und aufgestellten Füßen. Die Hände dürfen dich hinter dem Körper abstützen.","Lass beide Knie ein kleines Stück zu einer Seite sinken, während die Füße auf ihren Kanten mitrollen können.","Führ die Knie über die Mitte auf die andere Seite. Du musst mit keinem Knie den Boden erreichen."],
  {facing:"front",farPoses:trip(hipFar,edit(hipFar,{5:[132,168]}),edit(hipFar,{5:[170,177]})),betweenPoses:[null,hipSit],farBetweenPoses:[null,hipFar]});
const carry=edit(front,{3:[106,104],4:[104,134]});
const p=entry("single-suitcase-carry","Einarmiges Koffertragen","Gym","Seitlicher Rumpf und Griff","Eine leichte Kettlebell",["sides forearms","core glutes"],"floor",
  trip(carry,edit(carry,{5:[114,154],6:[109,178],7:[102,184]})),
  ["Gewicht dicht neben dem Bein","Kleine Schritte","Absetzen und Seite wechseln"],
  ["Nimm eine leichte Kettlebell seitlich in eine Hand und steh aufrecht. Die freie Hand bleibt locker.","Geh mit kurzen Schritten. Lass dich vom Gewicht nicht zu einer Seite ziehen.","Setz die Kettlebell sicher ab und wechsel die Seite. Lieber leichter tragen als schief gehen."],
  {facing:"front",farPoses:trip(farFront,farFront),prop:"kettlebell",reference:"carry"});
const deadliftLow=[[165,79],[153,105],[104,131],[149,143],[146,181],[134,161],[122,190],[149,195]];
const deadliftTop=edit(standing,{3:[133,107],4:[139,141]});
const q=entry("kettlebell-floor-lift","Kettlebell-Kreuzheben vom Boden","Gym","Gesäß und Oberschenkel","Eine leichte Kettlebell",["glutes hamstrings quads","core lowback forearms"],"floor",
  trip(deadliftLow,deadliftTop),
  ["Kettlebell zwischen die Füße","Zum Stand hochdrücken","Kontrolliert am Boden absetzen"],
  ["Stell die Kettlebell mittig zwischen die Füße. Beuge Hüfte und Knie und greife den Griff mit beiden Händen.","Richte dich mit dem Gewicht nah am Körper auf. Bewege Hüfte und Schultern gleichmäßig, ohne hinten auszulehnen.","Schieb die Hüfte zurück und setz die Kettlebell ruhig ab. Bei zu geringer Beweglichkeit kannst du mit erhöhtem Griff beginnen."],
  {prop:"kettlebell",reference:"lift"});
const extSide=edit(side,{3:[114,177],4:[125,190]});
const r=entry("side-lying-external-rotation","Schulter-Außenrotation in Seitenlage","Gym","Rotatorenmanschette","Matte und leichte Kurzhantel",["rotators","delts upperback"],"mat",
  trip(extSide,edit(extSide,{4:[121,153]})),
  ["Ellbogen am Körper","Unterarm nach oben drehen","Langsam zurück"],
  ["Leg dich auf die Seite. Halte den oberen Ellbogen gebeugt am Körper und nimm eine sehr leichte Hantel.","Dreh den Unterarm langsam nach oben, ohne den Ellbogen abzuheben oder den Oberkörper mitzudrehen.","Senke die Hantel kontrolliert. Arbeite anfangs gegebenenfalls ohne Gewicht und nur in angenehmer Bewegung."],
  {facing:"up",prop:"dumbbell",reference:"shoulder"});
const bandStart=edit(front,{3:[116,91],4:[122,92]});
const bandFar=edit(farFront,{3:[144,91],4:[138,92]});
const s=entry("standing-band-pull-apart","Trainingsband auf Brusthöhe auseinanderziehen","Gym","Oberer Rücken und hintere Schulter","Leichtes Trainingsband",["upperback delts","rotators"],"floor",
  trip(bandStart,edit(bandStart,{3:[92,84],4:[69,86]})),
  ["Leichtes Band vor der Brust halten","Band auseinanderziehen","Hände wieder zusammenführen"],
  ["Greife ein geprüftes, leichtes Band mit beiden Händen vor der Brust. Ellenbogen bleiben locker.","Zieh die Hände zu den Seiten, bis dein Bewegungsspielraum bequem endet. Schultern nicht hochziehen.","Führ die Hände langsam zurück. Das Band nicht Richtung Gesicht führen oder zurückschnellen lassen."],
  {facing:"front",farPoses:trip(bandFar,edit(bandFar,{3:[168,84],4:[191,86]})),dynamicLine:"hands-between"});
const t=entry("wall-tibialis-raise","Fußspitzenheben an der Wand","Zuhause","Schienbeine","Feste Wand",["shins",""],"floor",
  trip(standing,edit(standing,{7:[145,176]})),
  ["Fersen aufstellen","Fußspitzen anheben","Kontrolliert absenken"],
  ["Lehn dich mit dem Rücken an eine feste Wand und stell die Füße etwas davor auf.","Zieh beide Fußspitzen zu dir. Die Fersen bleiben am Boden.","Senke die Ballen wieder langsam. Bleib ohne Schwung an der Wand."],
  {equipmentPaths:["M102 199V38"],reference:"clinic"});
const heelReach=edit(floor,{3:[105,154],4:[119,135],5:[154,140]});
const u=entry("supine-cross-knee-rotation","Knie in Rückenlage zur Seite führen","Mobilität","Seitlicher Rumpf und Hüfte","Matte",["sides glutes","","mobility"],"mat",
  trip(heelReach,edit(heelReach,{5:[167,166],6:[181,188],7:[200,191]}),heelReach),
  ["Knie aufstellen","Knie seitlich führen","Zur Mitte zurück"],
  ["Leg dich auf den Rücken und stell beide Füße auf. Schultern liegen entspannt auf.","Führ die gebeugten Knie ein kleines Stück zur Seite. Lass die gegenüberliegende Schulter am Boden.","Kehre langsam zur Mitte zurück. Wechsle die Seite ohne Schwung."],
  {facing:"up",reference:"clinic"});
const chestReach=edit(four,{1:[148,129],3:[169,152],4:[193,195]});
const v=entry("recovery-child-pose-reach","Rücken entlasten im Fersensitz","Regeneration","Breiter Rücken und Schultergürtel","Matte",["lats delts","","mobility"],"mat",
  trip(chestReach,edit(chestReach,{0:[123,155],1:[108,164],2:[78,165],3:[153,178],4:[197,195],5:[117,190]}),chestReach),
  ["Vierfüßler einnehmen","Hüfte zurückführen","In den Vierfüßler zurück"],
  ["Setz Hände und Knie auf eine Matte. Lass Hals und Schultern locker.","Schieb die Hüfte sanft nach hinten und lass die Hände vorn. Nur so weit gehen, wie die Knie es angenehm finden.","Komm langsam wieder nach vorn. Wenn es im Knie drückt, lass die Übung aus."],
  {reference:"clinic"});
const lead=edit(standing,{3:[146,97],4:[151,120],5:[151,150],6:[161,184],7:[180,190]});
const rearLead=edit(standing,{3:[110,118],4:[101,143],5:[106,160],6:[102,189],7:[123,194]});
const w=entry("low-impact-box-step","Boxschritt ohne Sprünge","Cardio","Beine und Koordination","Freie, rutschfeste Fläche",["quads calves glutes","core","movement"],"floor",
  trip(standing,lead,rearLead),
  ["Locker aufstellen","Vor und zur Seite gehen","Zurück und schließen"],
  ["Stell dich aufrecht auf eine freie Fläche und beginne mit kleinen Schritten.","Geh mit einem Fuß leicht nach vorn und mit dem anderen zur Seite. Lass die Arme locker mitschwingen.","Geh zurück zum Start und schließ die Füße. Wechsle die Führungsseite. Ohne Sprung und im Gesprächstempo."],
  {farPoses:trip(edit(standing,{5:[113,156],6:[110,189],7:[130,194]}),rearLead,lead)});
const shrug=edit(standing,{1:[126,78],3:[126,105],4:[126,136]});
const x=entry("standing-dumbbell-shrug","Schulterheben mit Kurzhanteln","Gym","Oberer Rücken","Zwei leichte Kurzhanteln",["upperback","forearms"],"floor",
  trip(shrug,edit(shrug,{1:[127,68],3:[127,96],4:[127,126]}),shrug),
  ["Hanteln seitlich halten","Schultern gerade anheben","Langsam absenken"],
  ["Stell dich stabil hin, halte die Hanteln seitlich und lass die Arme lang.","Zieh die Schultern gerade ein Stück nach oben, ohne sie zu kreisen oder die Ellenbogen zu beugen.","Senke die Schultern kontrolliert. Kopf und Rumpf bleiben ruhig."],
  {prop:"dumbbell"});
// Calisthenics equipment is anchored in the scene, not attached to the animated joints.
const overheadBar = ["M44 195V32H216V195"];
const mirror = pose=>pose.map(([x,y])=>[260-x,y]);
const grip = [103,32];
const overhead = ([headY,shoulderY,hipY,elbow,knee,heel,toe])=>[[130,headY],[116,shoulderY],[120,hipY],elbow,grip,[113,knee],heel,toe];
const hangNeutral = overhead([62,86,131,[108,60],161,[110,189],[102,194]]);
const hangLoaded = overhead([71,94,137,[109,63],165,[110,189],[102,194]]);
const hangReleased = overhead([65,89,133,[108,61],162,[110,189],[102,194]]);
const hang = [hangNeutral,hangLoaded,hangReleased];

const scapular = [
  overhead([76,99,145,[108,65],167,[113,184],[110,188]]),
  overhead([67,91,137,[108,61],159,[113,176],[110,180]]),
  overhead([73,96,142,[108,64],164,[113,181],[110,185]]),
];
const pullUp = [
  overhead([76,99,144,[108,65],166,[113,183],[110,187]]),
  overhead([15,40,86,[90,56],116,[113,144],[110,150]]),
  overhead([52,76,122,[93,63],150,[113,170],[110,175]]),
];
const barClip = (poses, reference)=>({facing:"front",farPoses:poses.map(mirror),equipmentPaths:overheadBar,reference});

// Profile view keeps the fixed bar ends visible without drawing the crossbar across the torso.
const lowBar = ["M174 195V89M152 89h22M152 85a4 4 0 1 1 0 8a4 4 0 1 1 0 -8"];
const rowPoses = [
  [[172,131],[148,143],[108,166],[150,116],[152,89],[83,176],[48,193],[39,184]],
  [[184,79],[160,94],[113,135],[128,101],[152,89],[81,163],[48,193],[39,184]],
  [[177,111],[153,121],[111,153],[139,112],[152,89],[82,172],[48,193],[39,184]],
];
const parallelBar = ["M67 116h126M81 116v79m98 -79v79","M83 126h126m-112 0v69m98 -69v69"];
const pressPoses = [
  [[129,52],[121,76],[121,120],[114,97],[110,126],[115,158],[117,189],[132,194]],
  [[130,43],[124,68],[125,113],[118,98],[110,126],[116,156],[121,189],[136,194]],
  [[130,49],[123,73],[122,117],[115,98],[110,126],[116,158],[118,189],[133,194]],
];
const pressFar = pressPoses.map(pose=>edit(pose,{1:[137,pose[1][1]-3],2:[138,pose[2][1]-3],3:[135,94],4:[132,116],5:[137,155],6:[138,188],7:[151,193]}));
const calisthenicsAdditions = [
  entry("calisthenics-foot-supported-hang","Hang mit Fußunterstützung","Zuhause","Griff und Schultergürtel","Fest montierte niedrige Klimmzugstange",["hands forearms","lats upperback rotators"],"floor",
    hang,["Stange greifen","Last dosieren","Last auf Füße nehmen"],
    ["Greife die fest montierte Stange von unten. Beide Füße stehen auf rutschfestem Boden; beuge die Knie leicht.","Lass die Arme lang und gib langsam etwas Gewicht an die Hände ab. Beide Füße behalten Kontakt, damit du die Last jederzeit regulieren kannst.","Belaste wieder die Füße, bevor du loslässt. Nicht anspringen und keinen schmerzhaften Zug zulassen."],barClip(hang,"pullProgressions")),
  entry("calisthenics-scapular-pull","Schulterblatt-Klimmzug","Zuhause","Breiter und oberer Rücken","Fest montierte Klimmzugstange",["lats upperback","forearms rotators core"],"floor",
    scapular,["Mit langen Armen hängen","Schultern von den Ohren weg","Kontrolliert zurück"],
    ["Greife die feste Stange im Obergriff und hänge ohne Schwung. Halte die Ellbogen während der ganzen Bewegung gestreckt.","Zieh die Schulterblätter etwas nach unten. Der Körper hebt sich nur wenig; lass die Beine ruhig.","Geh langsam in den langen Hang zurück. Falls du die Bewegung noch nicht kontrollierst, übe zunächst mit Fußkontakt an einer niedrigeren Stange."],barClip(scapular,"pullProgressions")),
  entry("calisthenics-low-bar-row","Rudern an der niedrigen Stange","Zuhause","Oberer und breiter Rücken","Fest montierte niedrige Stange",["upperback lats","delts biceps forearms core glutes"],"floor",
    rowPoses,["Unter der Stange ausrichten","Brust Richtung Stange ziehen","Arme langsam strecken"],
    ["Greife eine feste, niedrige Stange von unten. Setze die Fersen sicher auf und bilde mit Rumpf und Beinen eine Linie.","Zieh die Brust zur Stange, ohne die Hüfte vorzuschieben. Die Ellbogen bewegen sich nach hinten.","Senke dich kontrolliert ab. Für einen leichteren Einstieg: höhere feste Stange wählen und die Knie beugen."],{facing:"up",equipmentPaths:lowBar,reference:"invertedRow"}),
  entry("calisthenics-pull-up","Klimmzug im Obergriff","Zuhause","Breiter und oberer Rücken","Fest montierte Klimmzugstange",["lats upperback","biceps forearms delts core"],"floor",
    pullUp,["Ruhig in den Hang","Körper nach oben ziehen","Kontrolliert absenken"],
    ["Greife die fest montierte Stange etwas breiter als schulterbreit im Obergriff. Beginne mit langen Armen und ruhigen Beinen.","Zieh die Ellbogen nach unten, bis das Kinn knapp über der Stange ist, ohne den Kopf vorzuschieben oder mit den Beinen Schwung zu holen.","Senke dich ohne Fallenlassen zurück. Wenn volle Wiederholungen nicht kontrolliert gelingen, starte mit Rudern oder einer unterstützten Variante."],barClip(pullUp,"pull")),
  entry("calisthenics-foot-supported-parallel-hold","Barrenstütz mit Fußunterstützung","Zuhause","Trizeps und Schultergürtel","Fest montierte Parallelholme",["triceps serratus","delts chest core rotators"],"floor",
    pressPoses,["Füße sicher aufstellen","Holme nach unten drücken","Füße wieder stärker belasten"],
    ["Stell dich zwischen niedrige, feste Parallelholme. Greife beide Holme und halte beide Füße auf rutschfestem Boden.","Drück die Holme nach unten, bis die Arme lang sind. Halte den Brustkorb ruhig, ohne die Schultern hochzuziehen; die Füße tragen weiter einen Teil des Gewichts.","Halte kurz und atme weiter. Nimm das Gewicht kontrolliert auf die Füße zurück; für diese Übung nicht in einen Dip absenken."],{equipmentPaths:parallelBar,farPoses:pressFar}),
];
const additions=[a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,t,u,v,w,x,...arenaGuideVariety,...calisthenicsAdditions,...arenaGymFreshMoves,...arenaHomeFreshMoves,...arenaCalisthenicsFreshMoves,...arenaPracticalGuideMoves,...arenaEverydayGuideMoves,...arenaVariedGuideMoves];
export const arenaGuideExpansion=additions.map(({exercise})=>exercise);
export const arenaGuideExpansionAnatomy=Object.freeze(Object.fromEntries(additions.map(({exercise,anatomy})=>[exercise.slug,anatomy])));
export const arenaGuideExpansionClips=Object.freeze(Object.fromEntries(additions.map(({exercise,clip})=>[exercise.slug,clip])));
