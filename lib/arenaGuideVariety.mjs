// Original schematic drawings: head, shoulder, hip, elbow, hand, knee, heel, toe.
// These illustrations show direction and contact points, not prescribed joint angles.
const P=(base,changes)=>base.map((point,index)=>changes[index]??point);
const frames=(start,middle,end=start)=>[start,middle,end];
const mirror=pose=>pose.map(([x,y])=>[260-x,y]);
const side=[[140,47],[135,76],[128,124],[138,103],[145,128],[131,159],[129,189],[150,194]];
const front=[[130,47],[115,76],[119,125],[106,102],[105,128],[115,159],[114,189],[105,194]];
const seat=[[117,51],[113,82],[112,138],[121,107],[136,132],[151,140],[149,189],[169,194]];
const frontSeat=[[130,53],[115,83],[119,138],[109,111],[110,131],[111,153],[110,189],[100,194]];
const mat=[[66,179],[88,182],[130,182],[106,190],[126,191],[159,140],[177,189],[197,194]];
const chair=["M95 195v-54h68v54M95 141V94"];
const wideChair=["M97 195v-53h66v53M97 142V90h66v52"];
const ref={
  flexibility:"https://www.nhs.uk/live-well/exercise/flexibility-exercises/",
  warmup:"https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/",
  seated:"https://www.cuh.nhs.uk/our-services/physiotherapy-outpatients/outpatient-physio-resources/resources/shoulder/seated-stretches/",
  neck:"https://www.cuh.nhs.uk/patient-information/spinal-range-of-movementstretching-exercises/",
  ankle:"https://www.opalreturntowork.nhs.uk/exercises/knee-to-wall-stretch/",
  cool:"https://www.nhs.uk/live-well/exercise/how-to-stretch-after-exercising/",
  thoracic:"https://www.opalreturntowork.nhs.uk/exercises/seated-thoracic-extension/",
  mobility:"https://www.berkshirehealthcare.nhs.uk/advice/mid-back-pain",
  erg:"https://www.concept2.com/training/rowing-technique",
  quadriceps:"https://www.ruh.nhs.uk/patients/patient_information/PCFS017_Stretches_for_Lower_Limb.pdf",
  breathing:"https://www.asph.nhs.uk/relaxation-breathing-and-mindful-movement",
  wrist:"https://www.leedsth.nhs.uk/patients/resources/wrist-exercises/",
  arms:"https://www.worcsacute.nhs.uk/leaflets/stretching-exercises-physiotherapy/",
};
const build=(slug,name,category,muscle,equipment,anatomy,scene,poses,labels,cues,options={})=>{
  const {source,...drawing}=options;
  return {
    exercise:{slug,name,category,muscle,equipment,instructions:cues.slice(0,2).join(" "),cue:cues[2],...(source?{source:ref[source]}:{})},
    anatomy:{primary:anatomy[0].split(" "),secondary:(anatomy[1]??"").split(" ").filter(Boolean),kind:category==="Cardio"?"movement":"mobility"},
    clip:{title:name,scene,poses,labels,cues,prop:null,facing:"right",supportPose:null,...drawing},
  };
};

const ankleSet=P(side,{3:[157,93],4:[184,89],5:[144,159],6:[141,190],7:[166,194]});
const ankleBack=P(side,{2:[125,125],5:[103,162],6:[90,189],7:[110,194]});
const anklePress=P(ankleSet,{0:[151,48],1:[145,77],2:[138,126],3:[161,100],5:[166,161]});
const wallAnkle=build("mobility-ankle-knee-to-wall","Knie zur Wand führen","Mobilität","Sprunggelenk und Wade","Feste Wand",["calves shins"],"frontWall",
  frames(ankleSet,anklePress),["Vorderen Fuß aufstellen","Knie zur Wand führen","Zurück und wechseln"],
  ["Stell dich im kleinen Schritt vor eine feste Wand. Stütz dich locker ab und behalte die vordere Ferse am Boden.","Führ das vordere Knie langsam in Richtung Wand und über den mittleren Zehen nach vorn. Die Ferse bleibt unten.","Geh zurück in den Start. Wähle einen kleineren Weg, falls die Ferse abhebt, und wechsle dann das Bein."],
  {farPoses:frames(ankleBack,P(ankleBack,{2:[134,125],5:[110,161],6:[92,185]})),source:"ankle"});

const wide=P(front,{3:[101,104],4:[112,124],5:[98,159],6:[77,189],7:[64,194]});
const sideShift=P(wide,{0:[114,55],1:[100,80],2:[101,134],3:[91,106],4:[103,130],5:[88,156]});
const sideShiftFar=P(mirror(wide),{0:[114,55],1:[128,80],2:[121,134],3:[140,109],4:[128,130],5:[148,159]});
const adductorShift=build("mobility-standing-adductor-shift","Seitlicher Gewichtswechsel im breiten Stand","Mobilität","Innere Oberschenkel und Hüfte","Rutschfester Boden",["adductors","glutes quads"],"floor",
  frames(wide,sideShift),["Breit und stabil stehen","Gewicht zu einer Seite","Durch die Mitte wechseln"],
  ["Stell beide Füße deutlich breiter als hüftbreit auf. Lass die Knie locker und setz die Hände leicht an die Hüfte.","Verlagere das Gewicht langsam auf ein Bein und beug dieses Knie leicht. Das andere Bein bleibt lang, beide Füße bleiben stehen.","Richte dich in der Mitte wieder auf. Wiederhole die Bewegung zur anderen Seite, ohne federnd in die Dehnung zu gehen."],
  {facing:"front",farPoses:frames(mirror(wide),sideShiftFar)});

const doorSet=P(side,{3:[161,79],4:[161,52],5:[145,159],6:[146,189],7:[169,194]});
const doorOpen=P(doorSet,{0:[154,46],1:[145,76],2:[134,123],5:[152,158]});
const doorRear=P(doorSet,{1:[129,78],3:[116,106],4:[116,132],5:[114,159],6:[104,189],7:[124,194]});
const door=build("mobility-single-arm-doorway","Brust öffnen am Türrahmen","Mobilität","Brust und vordere Schulter","Fester Türrahmen",["chest delts"],"floor",
  frames(doorSet,doorOpen),["Unterarm am Rahmen anlegen","Brust sanft vorführen","Zurück und Seite wechseln"],
  ["Leg einen Unterarm seitlich an einen festen Türrahmen und stell einen Fuß ein kleines Stück vor. Der Ellenbogen bleibt unter oder etwa auf Schulterhöhe.","Verlagere das Gewicht sanft nach vorn, bis du vorne an der Brust einen leichten Zug spürst. Zieh die Schulter nicht hoch.","Nimm das Gewicht zurück und lass den Arm sinken. Wechsel die Seite und bleib auf beiden Seiten im angenehmen Bereich."],
  {farPoses:frames(doorRear,P(doorRear,{1:[140,79],2:[134,123],3:[127,106],4:[127,132]})),equipmentPaths:["M161 44v151h13v-151","M151 44h34"]});

const rotStart=P(front,{3:[109,105],4:[124,112]});
const rotOut=P(rotStart,{4:[80,110]});
const shoulder=build("mobility-elbows-in-shoulder-turn","Schultern bei angelegten Ellenbogen öffnen","Mobilität","Schulterrotatoren","Kein Gerät",["rotators","delts"],"floor",
  frames(rotStart,rotOut),["Ellbogen seitlich anlegen","Unterarme nach außen drehen","Hände wieder zusammenführen"],
  ["Steh aufrecht und beug beide Ellenbogen. Die Oberarme bleiben locker an den Seiten und die Hände zeigen nach vorn.","Dreh die Unterarme gleichzeitig langsam nach außen. Halte die Ellenbogen nah am Körper und bewege den Brustkorb nicht mit.","Führe die Hände wieder vor den Körper. Verkleinere den Bewegungsweg, wenn du mit den Schultern ausweichst."],
  {facing:"front",farPoses:frames(mirror(rotStart),mirror(rotOut))});

const heelStart=P(seat,{3:[110,103],4:[114,131]});
const heelExtend=P(heelStart,{5:[152,142],6:[189,190],7:[198,175]});
const heelFar=P(heelStart,{1:[107,84],3:[107,103],4:[108,133],5:[141,144],6:[138,190],7:[153,194]});
const heelDig=build("cardio-seated-heel-digs","Fersentippen mit Armschwung im Sitzen","Cardio","Beine und Koordination","Stabiler Stuhl",["quads shins","delts hipflexors"],"floor",
  frames(heelStart,heelExtend),["Füße unter die Knie","Ferse vorn auftippen","Zurück und wechseln"],
  ["Setz dich auf einen stabilen Stuhl. Stell beide Füße auf und lass deine Arme locker neben dem Körper.","Tipp mit einer Ferse weiter vorn auf, während der gegenüberliegende Arm sanft nach vorn schwingt. Zieh die Fußspitze leicht nach oben.","Stell den Fuß wieder unter das Knie und wechsel die Seite. Wähle einen ruhigen, gleichmäßigen Takt."],
  {equipmentPaths:chair,farPoses:frames(heelFar,P(heelFar,{3:[135,98],4:[163,90]})),source:"warmup"});

const crossSet=P(front,{3:[102,96],4:[115,104]});
const crossLeft=P(crossSet,{3:[107,92],4:[110,100],5:[117,118],6:[107,154],7:[99,160]});
const crossRight=P(mirror(crossSet),{3:[143,107],4:[118,112]});
const crossReach=build("cardio-opposite-hand-knee","Knie zur gegenüberliegenden Hand","Cardio","Hüftbeuger und Koordination","Freie, rutschfeste Fläche",["hipflexors quads","core delts"],"floor",
  frames(crossSet,crossLeft),["Aufrecht aufstellen","Knie diagonal zur Hand","Absetzen und wechseln"],
  ["Stell dich aufrecht und etwa hüftbreit hin. Lass genug Platz und hebe die Arme locker vor den Körper.","Hebe ein Knie ein wenig und führ die gegenüberliegende Hand zu ihm. Bleib stabil auf einem Fuß; Berühren ist nicht nötig.","Setz den Fuß weich ab und wechsel. Halte den Oberkörper aufrecht und steigere das Tempo erst, wenn der Seitenwechsel sicher ist."],
  {facing:"front",farPoses:frames(mirror(crossSet),crossRight),source:"warmup"});

const skiSet=P(side,{3:[118,104],4:[104,118],5:[151,151],6:[157,188],7:[178,194]});
const skiOther=P(skiSet,{2:[126,125],3:[150,95],4:[177,95],5:[108,159],6:[94,187],7:[114,193]});
const ski=build("cardio-ski-stride-no-hop","Skischritt ohne Sprung","Cardio","Beine und Armkoordination","Freie, rutschfeste Fläche",["quads glutes calves","delts core"],"floor",
  frames(skiSet,side,skiOther),["Ein Fuß vorn, einer hinten","Füße unter dem Körper","Schrittstellung wechseln"],
  ["Beginne mit einem kleinen Schritt nach vorn. Schwing den gegenüberliegenden Arm vor und den anderen locker zurück.","Führ die Füße kurz unter dem Körper zusammen. Beide Füße sollen leise und kontrolliert aufsetzen.","Wechsle die Schrittstellung und den Armschwung. Mach kleine Schritte ohne Sprung und halte genügend Abstand zu Möbeln."],
  {farPoses:frames(skiOther,P(side,{1:[132,79],3:[123,104],4:[119,130],6:[123,189],7:[145,194]}),skiSet)});

const tapSet=frontSeat;
const tapOut=P(tapSet,{3:[102,98],4:[85,91],5:[97,151],6:[79,185],7:[66,194]});
const tap=build("cardio-seated-side-toe-tap","Seitliches Zehentippen im Sitzen","Cardio","Seitliche Hüfte und Koordination","Stabiler Stuhl",["abductors calves","delts core"],"floor",
  frames(tapSet,tapOut),["Beide Füße aufstellen","Fuß und Arm seitlich öffnen","Zurück zur Mitte"],
  ["Sitz aufrecht auf einem festen Stuhl, beide Füße unter den Knien. Stell den Stuhl bei Bedarf gegen eine Wand.","Tipp mit einem Fuß seitlich auf und führ den Arm derselben Seite ein kleines Stück hinaus. Das Gewicht bleibt auf dem Sitz.","Hol Fuß und Arm wieder zurück und wechsel zur anderen Seite. Beginne mit kleinen, ruhigen Bewegungen."],
  {facing:"front",farPoses:frames(mirror(tapSet),mirror(tapSet)),equipmentPaths:wideChair});

const neckSet=P(frontSeat,{3:[104,111],4:[110,134]});
const neckTilt=P(neckSet,{0:[115,55]});
const neckFar=P(mirror(neckSet),{0:[115,55]});
const neck=build("recovery-seated-neck-side-tilt","Nacken seitlich lockern im Sitzen","Regeneration","Seitlicher Nacken","Stabiler Stuhl",["neck","upperback"],"floor",
  frames(neckSet,neckTilt),["Aufrichten und Schultern lösen","Ohr zur Seite neigen","Zur Mitte und andere Seite"],
  ["Setz dich aufrecht auf einen festen Stuhl. Lass beide Schultern entspannt und schau geradeaus.","Neig das Ohr langsam in Richtung derselben Schulter. Die Schulter bleibt unten und du ziehst nicht mit der Hand nach.","Kehre behutsam zur Mitte zurück und wechsel die Seite. Ein leichter Zug reicht; bei Schwindel oder Schmerzen abbrechen."],
  {facing:"front",farPoses:frames(mirror(neckSet),neckFar),equipmentPaths:wideChair,source:"neck"});

const reach=P(frontSeat,{3:[107,105],4:[114,104]});
const reachAcross=P(reach,{3:[135,94],4:[166,95]});
const nearAssist=P(mirror(reach),{3:[156,105],4:[139,102]});
const sideShoulder=build("recovery-cross-body-shoulder","Schulter sanft quer vor dem Körper dehnen","Regeneration","Hintere Schulter","Stabiler Stuhl",["delts","upperback"],"floor",
  frames(reach,reachAcross),["Arm locker nach vorn führen","Oberarm quer heranführen","Lösen und wechseln"],
  ["Sitz stabil und führ einen Arm locker auf Brusthöhe nach vorn. Die Schulter bleibt weg vom Ohr.","Bring den Arm quer vor den Brustkorb und stütz ihn mit der anderen Hand am Oberarm, nicht am Ellenbogen. Dreh den Oberkörper nicht mit.","Löse den Gegenhalt langsam. Senke beide Arme und wechsle die Seite. Kein Druck auf das Gelenk."],
  {facing:"front",farPoses:frames(mirror(reach),nearAssist),equipmentPaths:wideChair,source:"seated"});

const legLong=P(seat,{3:[120,109],4:[135,133],5:[156,154],6:[187,189],7:[194,174]});
const legLean=P(legLong,{0:[142,65],1:[130,92],2:[114,139],3:[137,116],4:[145,138]});
const legFar=P(seat,{1:[108,84],3:[114,110],4:[127,133],5:[144,143],6:[141,189],7:[158,194]});
const hamstring=build("recovery-seated-hamstring-hinge","Oberschenkelrückseite im Sitzen dehnen","Regeneration","Hinterer Oberschenkel","Stabiler Stuhl",["hamstrings"],"floor",
  frames(legLong,legLean),["Eine Ferse vorn aufsetzen","Aus der Hüfte nach vorn neigen","Aufrichten und wechseln"],
  ["Sitz auf der vorderen Hälfte eines stabilen Stuhls. Stell ein Bein mit der Ferse weiter vorn ab. Das andere Knie bleibt gebeugt.","Kippe mit langem Rücken leicht aus der Hüfte nach vorn, bis in der Rückseite des vorderen Beins ein sanfter Zug entsteht.","Richte dich langsam wieder auf, bevor du den Fuß zurückstellst. Wechsle dann die Seite und fedre nicht nach."],
  {farPoses:frames(legFar,P(legFar,{1:[125,93],3:[130,117],4:[136,138]})),equipmentPaths:chair,source:"seated"});

const kneeStart=P(mat,{3:[107,183],4:[138,182],5:[160,143],6:[187,190],7:[207,194]});
const kneeGather=P(kneeStart,{3:[108,159],4:[145,139],5:[144,134],6:[170,151],7:[183,162]});
const kneeSupport=P(mat,{3:[108,190],4:[123,191],5:[166,150],6:[189,191],7:[211,194]});
const kneeHug=build("recovery-single-knee-hug","Ein Knie sanft zum Oberkörper führen","Regeneration","Gesäß und unterer Rücken","Matte",["glutes lowback"],"mat",
  frames(kneeStart,kneeGather),["Rückenlage mit aufgestellten Füßen","Ein Knie sanft heranholen","Kontrolliert abstellen"],
  ["Leg dich auf eine Matte auf den Rücken und stell beide Füße auf. Lass Kopf und Schultern entspannt.","Heb ein Knie an und halte den Oberschenkel mit beiden Händen. Führ ihn nur so weit heran, wie es ohne Druck angenehm bleibt.","Stell den Fuß langsam zurück auf die Matte und wechsel. Der andere Fuß bleibt am Boden und du atmest ruhig weiter."],
  {facing:"up",farPoses:frames(kneeSupport,P(kneeSupport,{3:[107,159],4:[141,138]})),source:"cool"});

export const arenaGuideVariety=[wallAnkle,adductorShift,door,shoulder,heelDig,crossReach,ski,tap,neck,sideShoulder,hamstring,kneeHug];

const standingHip=P(side,{3:[117,108],4:[129,122]});
const standingExtend=P(standingHip,{0:[126,44],1:[122,76],2:[129,124],3:[109,105],4:[128,122]});
const gentleExtend=build("mobility-standing-back-extension","Oberkörper im Stand sanft aufrichten und öffnen","Mobilität","Rücken und Körpervorderseite","Kein Gerät",["upperback lowback","core"],"floor",
  frames(standingHip,standingExtend),["Hände locker an die Hüfte","Brust heben und leicht zurück","Aufrecht in die Mitte"],
  ["Steh hüftbreit und leg die Hände leicht an die Hüfte. Lass die Knie weich und den Blick nach vorn gerichtet.","Heb den Brustkorb und neige dich nur ein kleines Stück zurück. Nicht am Kopf ziehen oder Schwung holen.","Kehre langsam in den aufrechten Stand zurück. Lass die Bewegung klein und angenehm."],
  {farPoses:frames(P(standingHip,{3:[119,111],4:[131,127],6:[122,188],7:[143,195]}),P(standingExtend,{3:[111,110],4:[131,125],6:[122,188],7:[143,195]}))});

const kneel=[[165,103],[148,122],[110,130],[153,153],[155,193],[105,190],[77,190],[65,193]];
const elbowDown=P(kneel,{3:[164,138],4:[166,111]});
const elbowUp=P(elbowDown,{0:[166,95],1:[147,111],3:[143,82],4:[157,100]});
const torsoTurn=build("mobility-quadruped-elbow-open","Brustkorb im Vierfüßler aufdrehen","Mobilität","Brustwirbelsäule und Schultergürtel","Matte",["upperback chest","sides"],"mat",
  frames(elbowDown,elbowUp),["Eine Hand zum Hinterkopf","Ellenbogen langsam öffnen","Wieder senken und wechseln"],
  ["Stütz dich auf Händen und Knien ab. Leg eine Hand locker an den Hinterkopf und lass die andere Hand am Boden.","Führ den oberen Ellenbogen langsam zur Seite und nach oben. Der Brustkorb dreht mit, das Becken bleibt möglichst ruhig.","Bring den Ellenbogen wieder nach unten. Wechsel danach die Seite, ohne mit der Hand am Nacken zu ziehen."],
  {farPoses:frames(kneel,kneel),source:"mobility"});

const gateBase=P(front,{3:[103,101],4:[94,108]});
const gateLift=P(gateBase,{5:[109,128],6:[110,158],7:[100,164]});
const gateOut=P(gateLift,{5:[83,140],6:[91,169],7:[82,175]});
const gate=build("mobility-supported-hip-gate","Hüfte öffnen mit Festhalten","Mobilität","Seitliche und vordere Hüfte","Feste Stütze",["abductors hipflexors","core"],"floor",
  frames(gateBase,gateOut,gateBase),["Neben einer festen Stütze stehen","Knie erst heben, dann öffnen","Bein absetzen und wechseln"],
  ["Stell dich neben eine feste Stütze und halte dich locker fest. Verlagere das Gewicht auf das Standbein.","Heb das freie Knie leicht nach vorn und führ es in einem kleinen Bogen zur Seite. Lass den Oberkörper nach vorn ausgerichtet.","Führ das Bein ruhig zurück und setz es ab. Wechsel die Seite und halte den Kreis so klein wie nötig."],
  {facing:"front",farPoses:frames(mirror(gateBase),mirror(gateBase)),betweenPoses:[gateLift,gateLift],equipmentPaths:["M70 196v-84h29"]});

const seatCross=P(seat,{3:[132,101],4:[116,83]});
const seatArch=P(seatCross,{0:[103,49],1:[99,79],2:[111,138],3:[115,98],4:[102,83]});
const thoracic=build("mobility-seated-thoracic-extension","Brustwirbelsäule über die Stuhllehne strecken","Mobilität","Oberer Rücken und Brust","Stabiler Stuhl mit halbhoher Lehne",["upperback chest"],"floor",
  frames(seatCross,seatArch),["Arme vor der Brust kreuzen","Brustbein leicht nach oben führen","Aufrecht zurück in den Sitz"],
  ["Sitz mit beiden Füßen am Boden vor einer stabilen Lehne, die unterhalb der Schulterblätter endet. Kreuz die Arme vor der Brust.","Lehn den oberen Rücken behutsam über die Lehne. Lass das Kinn locker und kippe nicht ins Hohlkreuz.","Komm langsam wieder nach vorn in den Sitz. Mach den Bogen kleiner, wenn du den unteren Rücken statt den oberen bewegst."],
  {farPoses:frames(P(seatCross,{3:[127,108],4:[112,91],6:[144,189],7:[165,194]}),P(seatArch,{3:[109,106],4:[98,88],6:[144,189],7:[165,194]})),equipmentPaths:chair,source:"thoracic"});

const catchPose=[[156,55],[151,80],[128,133],[170,100],[193,109],[159,132],[183,162],[195,153]];
const drivePose=[[106,50],[110,80],[98,135],[137,100],[166,106],[146,146],[183,162],[195,153]];
const finishPose=[[77,53],[88,79],[94,135],[76,104],[115,116],[144,147],[183,162],[195,153]];
const armsAway=P(finishPose,{1:[92,84],3:[113,100],4:[143,104]});
const rowFar=pose=>pose.map(([x,y])=>[x-5,y+3]);
const rowing=build("cardio-rowing-ergometer","Rudern am Ergometer","Cardio","Beine, Gesäß und oberer Rücken","Ruderergometer",["quads glutes upperback","lats forearms core"],"floor",
  frames(catchPose,finishPose,catchPose),["Vorn mit langen Armen","Beine drücken, dann zum Rumpf ziehen","Arme vor, Körper vor, Knie beugen"],
  ["Stell die Füße sicher auf die Fußplatten und greif den Griff. Bring den Sitz nach vorn, beug die Knie und lass die Arme lang.","Drück erst mit den Beinen weg, richte danach den Oberkörper auf und zieh den Griff zuletzt unterhalb der Brust heran.","Schick die Hände zuerst wieder nach vorn. Neig den Oberkörper leicht vor und beug erst dann die Knie. Ruder zunächst ruhig und leicht."],
  {betweenPoses:[drivePose,armsAway],farPoses:frames(rowFar(catchPose),rowFar(finishPose)),farBetweenPoses:[rowFar(drivePose),rowFar(armsAway)],cableAnchors:[[224,110],null],equipmentPaths:["M58 148H202M64 148v43m110-43v43M182 170l15-23M210 186h25v-68h-25zM214 111h19"],source:"erg"});

const jackStart=P(front,{6:[122,189],7:[116,194]});
const jackOut=P(jackStart,{3:[96,62],4:[91,36],5:[91,161],6:[77,189],7:[65,194]});
const jackFarStart=mirror(jackStart);
const jackFarOut=P(jackFarStart,{3:[162,60],4:[168,36]});
const stepJack=build("cardio-step-jack-no-jump","Step Jack ohne Sprung","Cardio","Seitliche Hüfte, Waden und Schultergürtel","Freie, rutschfeste Fläche",["abductors calves delts","quads core"],"floor",
  frames(jackStart,jackOut),["Füße nah und Arme unten","Ein Bein zur Seite, beide Arme heben","Zur Mitte und Seite wechseln"],
  ["Stell dich aufrecht mit lockeren Armen hin. Wähle eine freie Fläche und lass die Knie weich.","Tipp einen Fuß seitlich auf und heb gleichzeitig beide Arme in einem angenehmen Bogen an. Du musst sie nicht bis über den Kopf führen.","Bring den Fuß zurück und senk die Arme. Wechsel die Seite. Es bleibt immer mindestens ein Fuß am Boden."],
  {facing:"front",farPoses:frames(jackFarStart,jackFarOut)});

const hopStart=P(side,{3:[133,115],4:[148,130]});
const aerial=hopStart.map(([x,y])=>[x,y-12]);
const land=P(hopStart,{0:[145,54],1:[138,82],2:[123,129],3:[136,114],5:[144,159],6:[129,187]});
const hop=build("cardio-low-ankle-hops","Niedrige Sprünge auf der Stelle","Cardio","Waden und Fußarbeit","Ebener, rutschfester Boden",["calves quads","glutes core"],"floor",
  frames(hopStart,aerial,land),["Locker und stabil stehen","Kleiner beidbeiniger Sprung","Leise mit weichen Knien landen"],
  ["Wenn du Sprungbelastung bereits gut verträgst, stell dich stabil auf einen ebenen Boden. Halte die Hände locker.","Hüpf mit beiden Füßen nur ein kleines Stück hoch. Bleib ungefähr an derselben Stelle und hol keinen Schwung mit dem Rücken.","Lande leise und lass die Knie leicht nachgeben. Stoppe, wenn du nicht mehr kontrolliert landest. Ohne Sprung ist Wadenheben die Alternative."],
  {farPoses:frames(P(hopStart,{5:[125,160],6:[122,189],7:[141,193]}),P(aerial,{5:[125,148],6:[122,177],7:[141,181]}),P(land,{5:[136,159],6:[122,188],7:[141,193]}))});

const shuttleStart=P(side,{0:[120,47],1:[115,76],2:[109,125],3:[123,103],4:[135,111],5:[110,156],6:[106,189],7:[125,194]});
const shuttleForward=P(shuttleStart,{0:[158,47],1:[153,76],2:[143,125],3:[145,105],4:[138,128],5:[159,152],6:[171,188],7:[188,192]});
const shuttleBack=P(shuttleStart,{0:[134,48],1:[128,76],2:[122,125],3:[136,105],4:[148,110],5:[113,155],6:[101,187],7:[119,195]});
const shuttle=build("cardio-forward-back-shuttle-walk","Vor-zurück-Gehen zwischen zwei Markierungen","Cardio","Beine und Richtungswechsel","Freier Gang und zwei flache Markierungen",["quads glutes calves","shins core"],"floor",
  frames(shuttleStart,shuttleForward,shuttleBack),["Freien Weg markieren","Kontrolliert vorwärtsgehen","Kleine Schritte zurück"],
  ["Lege zwei flache Markierungen so, dass du dazwischen ein paar Schritte machen kannst. Räum den Bereich dahinter frei und starte an der ersten Markierung.","Geh mit kurzen Schritten zur zweiten Markierung und werde davor langsamer. Kein Sprint und kein abruptes Abstoppen.","Geh vorsichtig mit kleinen Schritten zurück, solange du sicher stehen und den Weg frei halten kannst. Alternativ dreh dich um und geh vorwärts zurück."],
  {equipmentPaths:["M95 194h21M186 194h21"],farPoses:frames(P(shuttleStart,{5:[105,154],6:[99,189],7:[117,194]}),P(shuttleForward,{3:[166,99],4:[175,117],5:[133,156],6:[124,189],7:[142,194]}),P(shuttleBack,{5:[141,158],6:[144,189],7:[162,194]}))});

const wristSet=P(side,{3:[157,102],4:[172,103]});
const wristStretch=P(wristSet,{3:[160,100],4:[170,96]});
const wristFar=P(wristSet,{1:[132,78],3:[143,120],4:[163,106],6:[125,189],7:[143,194]});
const forearm=build("recovery-palm-up-forearm","Unterarm mit nach oben gerichteter Handfläche sanft dehnen","Regeneration","Unterarm","Kein Gerät",["forearms"],"floor",
  frames(wristSet,wristStretch),["Arm mit der Handfläche nach oben","Finger sanft nach unten führen","Lockerlassen und wechseln"],
  ["Streck einen Arm locker schräg vor dich aus. Die Handfläche zeigt nach oben, der Ellenbogen ist nicht durchgedrückt.","Führ die Finger mit der anderen Hand sanft nach unten, bis ein leichter Zug im Unterarm entsteht. Vermeide Druck direkt auf das Gelenk.","Lass langsam los und schüttel die Hand locker aus. Wechsel die Seite, ohne irgendeine schmerzhafte Stellung zu halten."],
  {farPoses:frames(wristFar,P(wristFar,{3:[146,117],4:[170,99]}))});

const triReady=P(frontSeat,{3:[98,67],4:[96,49]});
const triBend=P(triReady,{3:[103,44],4:[117,67]});
const triFarSet=P(mirror(frontSeat),{3:[154,83],4:[145,61]});
const triFarAssist=P(triFarSet,{3:[145,49],4:[106,44]});
const tri=build("recovery-seated-triceps-overhead","Hinteren Oberarm im Sitzen sanft dehnen","Regeneration","Trizeps","Stabiler Stuhl",["triceps","delts"],"floor",
  frames(triReady,triBend),["Einen Arm bequem anheben","Ellbogen beugen und leicht stützen","Lösen, senken, Seite wechseln"],
  ["Sitz stabil und heb einen Arm nur so weit, wie es deine Schulter angenehm zulässt. Lass die Rippen ruhig.","Beug den Ellenbogen, sodass sich die Hand Richtung oberer Rücken bewegt. Die andere Hand darf den Oberarm sanft stützen; nicht ziehen.","Lass den Arm langsam sinken und wechsle. Wähle eine kleinere Bewegung oder lass die Übung aus, wenn die Schulter stört."],
  {facing:"front",farPoses:frames(triFarSet,triFarAssist),equipmentPaths:wideChair});

const quadStart=[[66,173],[89,178],[132,180],[105,179],[133,177],[167,176],[199,183],[220,190]];
const quadHold=P(quadStart,{2:[130,181],3:[114,151],4:[115,164],5:[154,171],6:[122,162],7:[114,170]});
const quadBottom=P(quadStart,{3:[76,187],4:[61,187],5:[160,187],6:[190,190],7:[208,194]});
const quad=build("recovery-side-lying-quad","Vorderen Oberschenkel in Seitenlage dehnen","Regeneration","Vorderer Oberschenkel","Matte und kleines Kissen",["quads"],"mat",
  frames(quadStart,quadHold),["Seitlich mit Kopfstütze hinlegen","Oberes Knie angenehm beugen","Langsam lösen und wechseln"],
  ["Leg dich auf die Seite und stütz den Kopf bei Bedarf mit einem Kissen. Das untere Bein darf leicht gebeugt bleiben.","Beug das obere Knie, führ die Ferse zurück und fass den Fuß nur, wenn du gut herankommst. Lass die Hüfte ruhig und weich nicht nach hinten aus.","Löse den Griff und streck das Bein langsam. Wechsel dann die Seite. Bei unangenehmem Kniedruck weglassen."],
  {facing:"up",farPoses:frames(quadBottom,quadBottom),equipmentPaths:["M48 193q-6-10 4-10h26q10 3 11 10"],source:"quadriceps"});

const breatheSet=P(mat,{3:[109,183],4:[133,176],5:[158,132],6:[186,137],7:[195,137]});
const breatheIn=P(breatheSet,{3:[108,177],4:[131,171]});
const breatheOut=P(breatheSet,{3:[111,185],4:[134,178]});
const breathing=build("recovery-supported-breathing","Ruhig atmen mit abgelegten Unterschenkeln","Regeneration","Bauch und Brustkorb","Matte und stabiler Stuhl",["core chest"],"mat",
  frames(breatheSet,breatheIn,breatheOut),["Beine bequem auf dem Stuhl ablegen","Locker einatmen","Ohne Druck ausatmen"],
  ["Leg dich bequem auf den Rücken und leg die Unterschenkel auf einem stabilen Stuhl ab. Eine Hand darf locker auf den unteren Rippen liegen.","Atme ruhig ein und nimm wahr, wie sich die Rippen unter der Hand leicht bewegen. Du musst nicht möglichst tief einatmen.","Atme ohne Pressen wieder aus. Bleib bei deinem normalen Rhythmus und steh danach langsam auf."],
  {facing:"up",farPoses:frames(P(breatheSet,{3:[103,192],4:[120,192],5:[161,138],6:[183,141],7:[196,142]}),P(breatheSet,{3:[103,192],4:[120,192],5:[161,138],6:[183,141],7:[196,142]})),equipmentPaths:["M150 140h66v55m-65-54v54m65-55V105"],source:"breathing"});

arenaGuideVariety.push(gentleExtend,torsoTurn,gate,thoracic,rowing,stepJack,hop,shuttle,forearm,tri,quad,breathing);

const threadReach=P(kneel,{0:[158,147],1:[141,153],3:[116,169],4:[93,174],2:[110,134]});
const thread=build("mobility-thread-needle","Arm im Vierfüßler unter dem Körper durchschieben","Mobilität","Brustwirbelsäule und hintere Schulter","Matte",["upperback delts","sides"],"mat",
  frames(kneel,threadReach),["Hände und Knie aufstellen","Einen Arm unter dem Brustkorb durchschieben","Hand wieder aufsetzen und wechseln"],
  ["Stell Hände und Knie auf. Lass den Hals locker und stütze dich gleichmäßig ab.","Schieb einen Arm dicht über dem Boden unter dem Oberkörper durch. Lass den Brustkorb etwas mitdrehen und die andere Hand am Boden.","Zieh den Arm ruhig zurück und setz die Hand wieder auf. Wechsel die Seite; lege kein Gewicht auf den Kopf."],
  {farPoses:frames(kneel,P(kneel,{1:[148,130],3:[151,158]}))});

const ankleIn=P(frontSeat,{5:[109,153],6:[104,177],7:[111,173]});
const ankleOut=P(ankleIn,{7:[87,179]});
const ankleLevel=P(ankleIn,{7:[97,179]});
const ankleSide=build("mobility-seated-ankle-tilt","Fußsohle im Sitzen sanft nach innen und außen kippen","Mobilität","Sprunggelenk und seitlicher Unterschenkel","Stabiler Stuhl",["shins calves"],"floor",
  frames(ankleLevel,ankleIn,ankleOut),["Einen Fuß leicht abheben","Fußsohle behutsam nach innen kippen","Über die Mitte nach außen kippen"],
  ["Sitz aufrecht und heb einen Fuß leicht vom Boden. Lass das Knie ungefähr am selben Platz.","Kipp die Fußsohle ein kleines Stück nach innen. Beweg das Sprunggelenk, ohne den Oberschenkel mitzudrehen.","Komm über die Mitte und kipp den Fuß sanft nach außen. Stell ihn danach ab und wechsel die Seite."],
  {facing:"front",farPoses:frames(mirror(frontSeat),mirror(frontSeat)),equipmentPaths:wideChair});

const squeezeStart=P(frontSeat,{1:[112,87],3:[107,115],4:[115,139]});
const squeezeEnd=P(squeezeStart,{1:[105,83],3:[98,112],4:[115,139]});
const blades=build("mobility-seated-scapular-squeeze","Schulterblätter im Sitzen bewegen","Mobilität","Oberer Rücken und Schultergürtel","Stabiler Stuhl",["upperback","delts"],"floor",
  frames(squeezeStart,squeezeEnd),["Aufrecht sitzen und Hände ablegen","Schulterblätter sanft zusammenführen","Schultern wieder entspannen"],
  ["Sitz stabil mit beiden Füßen am Boden und leg die Hände leicht auf die Oberschenkel. Lass die Schultern locker.","Beweg beide Schulterblätter ein kleines Stück zur Mitte. Heb die Schultern dabei nicht an und drück die Brust nicht nach vorn.","Löse den Zug ruhig. Halte den Nacken locker und atme ohne Pause weiter."],
  {facing:"front",farPoses:frames(mirror(squeezeStart),mirror(squeezeEnd)),equipmentPaths:wideChair});

const hipRoll=P(frontSeat,{5:[111,151],6:[108,177],7:[106,181]});
const hipRollOut=P(hipRoll,{6:[84,172],7:[73,177]});
const hipInner=build("mobility-seated-hip-rotation-single","Hüfte im Sitzen gezielt nach innen drehen","Mobilität","Hüftrotatoren und seitliche Hüfte","Stabiler Stuhl",["abductors glutes"],"floor",
  frames(hipRoll,hipRollOut),["Knie gebeugt halten","Fuß ein Stück nach außen führen","Zur Mitte und Seite wechseln"],
  ["Sitz fest auf einem Stuhl. Heb einen Fuß leicht an und lass das zugehörige Knie ungefähr über demselben Punkt.","Führ den Unterschenkel ein kleines Stück nach außen. Die Bewegung kommt aus der Hüfte; das Knie bleibt ruhig und das Becken dreht nicht mit.","Bring den Fuß nach unten zurück und stell ihn ab. Wechsel die Seite und erzwing keinen großen Winkel."],
  {facing:"front",farPoses:frames(mirror(frontSeat),mirror(frontSeat)),equipmentPaths:wideChair});

const prayerSet=P(front,{3:[103,105],4:[128,90]});
const prayerDown=P(prayerSet,{3:[100,117],4:[128,111]});
const prayer=build("mobility-prayer-wrist-slide","Handflächen zusammenführen und absenken","Mobilität","Handgelenke und Unterarme","Kein Gerät",["forearms"],"floor",
  frames(prayerSet,prayerDown),["Handflächen vor der Brust zusammen","Hände langsam etwas absenken","Wieder anheben und lösen"],
  ["Leg beide Handflächen vor der Brust locker aneinander und lass die Ellenbogen seitlich sinken.","Senke die Hände ein kleines Stück, während sich die Handflächen weiter berühren. Ein sanfter Zug in den Unterarmen genügt.","Bring die Hände wieder hoch und löse sie. Beende die Bewegung, wenn Druck oder Kribbeln in den Händen entsteht."],
  {facing:"front",farPoses:frames(mirror(prayerSet),mirror(prayerDown)),source:"wrist"});

const sideGlide=P(front,{0:[113,54],1:[101,83],2:[119,125],3:[98,111],4:[98,145]});
const sideGlideFar=P(mirror(front),{0:[113,54],1:[128,75],2:[141,125],3:[144,102],4:[141,124]});
const sideslide=build("mobility-standing-side-hand-slide","Hand seitlich am Bein abwärts führen","Mobilität","Seitlicher Rumpf","Rutschfester Boden",["sides","core"],"floor",
  frames(front,sideGlide),["Aufrecht mit beiden Füßen stehen","Eine Hand am Bein hinabgleiten lassen","Zur Mitte aufrichten und wechseln"],
  ["Steh hüftbreit und lass beide Arme seitlich hängen. Verteile das Gewicht auf beide Füße.","Neig den Oberkörper leicht zu einer Seite und lass die Hand dort am Oberschenkel abwärtsgleiten. Dreh den Brustkorb nicht mit.","Richte dich in der Mitte wieder auf. Wechsel die Seite und halte die Bewegung klein, falls das Becken mitkippt."],
  {facing:"front",farPoses:frames(mirror(front),sideGlideFar),source:"mobility"});

const inclineA=P(side,{0:[139,46],1:[134,75],2:[125,121],3:[151,99],4:[165,113],5:[144,153],6:[157,178],7:[179,181]});
const inclineB=P(side,{0:[140,47],1:[136,76],2:[124,123],3:[119,103],4:[106,125],5:[109,158],6:[98,188],7:[123,191]});
const inclineC=P(side,{0:[139,46],1:[135,75],2:[125,122],3:[133,101],4:[141,118],5:[132,157],6:[129,185],7:[152,187]});
const inclineWalk=build("cardio-treadmill-gentle-incline","Gehen mit leichter Steigung auf dem Laufband","Cardio","Waden, Beine und Gesäß","Laufband mit Sicherheitsclip",["calves glutes quads","hamstrings core"],"floor",
  frames(inclineA,inclineC,inclineB),["Einen Fuß locker aufsetzen","Gleichmäßig über den Fuß abrollen","Den anderen Fuß nachführen"],
  ["Nutze den Sicherheitsclip und starte auf einem ebenen Band in einem Tempo, das du sicher beherrschst.","Wähl erst bei sicherem Gang eine kleine Steigung. Geh mit kurzen Schritten und bleib in einem Tempo, bei dem du sprechen kannst.","Stell vor dem Ende wieder eben und langsamer. Steig erst ab, wenn das Band vollständig steht."],
  {farPoses:frames(inclineB,P(inclineC,{5:[117,157],6:[115,189],7:[136,191]}),inclineA),equipmentPaths:["M70 196l127 -20h18v20zM196 176V62m-15 0h46m-39 6h31"]});

const crankMid=P(seat,{3:[147,109],4:[174,105]});
const crankUp=P(crankMid,{3:[144,91],4:[182,82]});
const crankLow=P(crankMid,{3:[144,116],4:[182,126]});
const crankForward=P(crankMid,{3:[153,100],4:[202,104]});
const crankBack=P(crankMid,{3:[138,110],4:[163,105]});
const armBike=build("cardio-seated-arm-ergometer","Armergometer im Sitzen","Cardio","Schultergürtel, Arme und Ausdauer","Armergometer und stabiler Sitz",["delts biceps triceps","forearms upperback"],"floor",
  frames(crankBack,crankUp,crankForward),["Sitz einstellen und Griffe sicher greifen","Eine Kurbel nach oben und vorn führen","Rund weiterkurbeln und Arme wechseln"],
  ["Stell den Sitz so ein, dass du beide Griffe sicher erreichst, ohne die Schultern hochziehen zu müssen. Beginne mit wenig Widerstand.","Beweg die Griffe ruhig im Kreis. Ein Arm führt nach oben, während der andere nach unten kommt. Der Oberkörper bleibt möglichst ruhig.","Kurbel im angezeigten Rundlauf weiter und lass die Ellenbogen locker. Senk vor dem Ende das Tempo und löse die Hände erst im Stillstand."],
  {farPoses:frames(crankForward,crankLow,crankBack),betweenPoses:[P(crankMid,{4:[168,91]}),P(crankMid,{4:[196,89]})],farBetweenPoses:[P(crankMid,{4:[196,121]}),P(crankMid,{4:[168,119]})],equipmentPaths:[...chair,"M182 127v64m0 0h31M182 104m-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0"]});

const waterStart=P(front,{3:[99,108],4:[91,124]});
const waterSide=P(waterStart,{0:[109,47],1:[95,75],2:[101,126],3:[78,101],4:[68,115],5:[82,155],6:[71,189],7:[58,193]});
const waterTogether=P(waterSide,{3:[86,107],4:[84,123],5:[97,157],6:[91,189],7:[82,193]});
const aquaSide=build("cardio-aqua-side-steps","Seitwärtsschritte im flachen Becken","Cardio","Seitliche Hüfte und Ausdauer","Freigegebenes, flaches Schwimmbecken",["abductors glutes quads","calves core"],"floor",
  frames(waterStart,waterSide,waterTogether),["Aufrecht und sicher im Wasser stehen","Einen kleinen Schritt zur Seite","Anderen Fuß nachholen und wechseln"],
  ["Wähl einen freien, freigegebenen Bereich mit sicherem Bodenkontakt. Stell die Füße hüftbreit und lass die Arme locker im Wasser.","Geh mit einem Fuß seitlich, ohne zu kreuzen. Verteil das Gewicht erst um, wenn der Fuß am Boden steht.","Hol den zweiten Fuß nach und wechsel nach einigen Schritten die Richtung. Geh nicht in tieferes Wasser und orientiere dich am Beckenrand."],
  {facing:"front",farPoses:frames(mirror(waterStart),P(mirror(waterStart),{1:[121,75],2:[123,126]}),P(mirror(waterStart),{1:[121,75],2:[123,126],5:[121,155],6:[119,189],7:[128,194]})),equipmentPaths:["M29 123q12-5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"]});

const grapeSet=P(front,{3:[106,104],4:[116,119]});
const grapeStep=P(grapeSet,{0:[111,50],1:[98,79],2:[103,128],5:[89,158],6:[77,188],7:[67,194]});
const grapeCross=P(grapeStep,{5:[92,159],6:[84,189],7:[73,195]});
const grapeFarInitial=mirror(grapeSet);
const grapeFarStep=P(grapeFarInitial,{0:[111,50],1:[123,78],2:[122,128],5:[133,158],6:[136,189],7:[146,194]});
const grapeFarCross=P(grapeFarStep,{5:[107,160],6:[78,185],7:[69,190]});
const grape=build("cardio-grapevine-cross-step","Seitlicher Kreuzschritt in ruhigem Tempo","Cardio","Fußarbeit und Koordination","Freie, rutschfeste Fläche",["abductors adductors quads","calves core"],"floor",
  frames(grapeSet,grapeStep,grapeCross),["Füße nebeneinander","Kleiner Schritt zur Seite","Den hinteren Fuß kreuzen und entkreuzen"],
  ["Stell dich aufrecht auf eine freie Fläche. Lass die Knie weich und nimm dir genug Platz auf beiden Seiten.","Mach einen kleinen Seitwärtsschritt und halte den Blick nach vorn gerichtet. Setz den Fuß kontrolliert auf.","Kreuze den anderen Fuß locker dahinter, geh seitlich wieder auseinander und wechsel. Wenn das Kreuzen unsicher ist, lass es weg."],
  {facing:"front",farPoses:frames(grapeFarInitial,grapeFarStep,grapeFarCross)});

const heelCurlStart=P(side,{3:[119,104],4:[110,113]});
const heelCurlLift=P(heelCurlStart,{3:[139,93],4:[155,85],5:[124,156],6:[100,154],7:[101,170]});
const heelCurlBack=P(heelCurlStart,{3:[135,101],4:[147,117],5:[125,157],6:[124,188],7:[146,193]});
const heelCurlCardio=build("cardio-alternating-heel-curl","Fersen abwechselnd nach hinten heben","Cardio","Oberschenkelrückseite und Koordination","Rutschfester Boden",["hamstrings calves","delts core"],"floor",
  frames(heelCurlStart,heelCurlLift,heelCurlBack),["Aufrecht ansetzen","Eine Ferse heben und Arme schwingen","Fuß absetzen und Seite wechseln"],
  ["Steh aufrecht mit lockeren Knien. Stell sicher, dass du rechts und links jeweils stabil auf einem Fuß stehen kannst.","Beug ein Knie und heb die Ferse nur ein kleines Stück hinter dir an, während die Arme locker mitschwingen. Der Oberschenkel bleibt ungefähr unter der Hüfte.","Stell den Fuß wieder ab und wechsel die Seite. Heb die Fersen im eigenen Rhythmus und vermeide einen Sprung."],
  {farPoses:frames(P(heelCurlStart,{5:[123,159],6:[119,189],7:[140,194]}),P(heelCurlStart,{3:[116,108],4:[106,123],5:[122,158],6:[119,189],7:[140,194]}),P(heelCurlLift,{3:[120,105],4:[113,116],6:[105,154],7:[106,167]}))});

const turnMarchA=P(front,{3:[109,100],4:[113,118],5:[112,151],6:[105,177],7:[96,186]});
const turnMarchB=P(front,{0:[137,48],1:[123,76],2:[124,125],3:[113,101],4:[126,112],5:[128,154],6:[126,187],7:[137,192]});
const turnMarchC=P(side,{5:[137,151],6:[136,179],7:[153,185]});
const turnMarch=build("cardio-march-quarter-turn","Marschieren mit kleinen Richtungswechseln","Cardio","Beine und Richtungswechsel","Freie, rutschfeste Fläche",["hipflexors quads calves","core"],"floor",
  frames(turnMarchA,turnMarchB,turnMarchC),["Locker auf der Stelle marschieren","Mit mehreren kleinen Schritten drehen","In neuer Richtung weitermarschieren"],
  ["Beginne mit kleinen Schritten auf der Stelle und lass die Arme locker mitschwingen. Halte den Bereich um dich herum frei.","Drehe über mehrere kleine Schritte etwa eine Vierteldrehung. Heb die Füße zum Umsetzen ab, statt sie fest auf dem Boden zu verdrehen.","Marschier einige Schritte in der neuen Richtung, bevor du erneut wechselst. Bei Unsicherheit bleib ohne Drehung auf der Stelle."],
  {farPoses:frames(mirror(front),P(mirror(front),{0:[137,48],3:[148,100],4:[139,122],6:[148,180],7:[157,188]}),P(side,{3:[127,104],4:[129,124],5:[125,157],6:[121,189],7:[144,194]}))});

const butterflySet=P(frontSeat,{2:[120,161],3:[110,130],4:[122,173],5:[94,154],6:[117,184],7:[129,185]});
const butterflyEase=P(butterflySet,{0:[130,52],1:[115,84],5:[88,165],6:[116,185]});
const butterfly=build("recovery-seated-butterfly","Innere Oberschenkel im Schmetterlingssitz dehnen","Regeneration","Innere Oberschenkel","Matte, bei Bedarf Kissen",["adductors"],"mat",
  frames(butterflySet,butterflyEase),["Fußsohlen locker aneinanderlegen","Knie nur durch ihr Eigengewicht sinken lassen","Hände lösen und Beine nacheinander strecken"],
  ["Sitz auf einer Matte, bei Bedarf erhöht auf einem festen Kissen. Bring die Fußsohlen locker zusammen und stütz die Hände leicht an den Füßen ab.","Lass die Knie ohne Druck ein kleines Stück zur Seite sinken. Bleib aufrecht und bewege die Knie nicht federnd.","Löse die Hände, heb ein Knie wieder an und streck die Beine nacheinander aus. Geh nur bis zu einem leichten Zug."],
  {facing:"front",farPoses:frames(mirror(butterflySet),mirror(butterflyEase)),source:"cool"});

const calfSet=P(ankleSet,{2:[133,126],5:[151,159],6:[143,189],7:[168,194]});
const calfRear=P(ankleBack,{5:[115,161],6:[100,190],7:[124,194]});
const calfBend=P(calfSet,{0:[144,56],1:[137,82],2:[132,136],5:[159,162]});
const calfRearBend=P(calfRear,{0:[144,56],1:[134,84],2:[132,136],5:[126,164]});
const soleus=build("recovery-wall-calf-bent-knee","Tiefe Wade mit gebeugtem Knie sanft dehnen","Regeneration","Wade","Feste Wand",["calves"],"frontWall",
  frames(calfSet,calfBend),["Kleine Schrittstellung an der Wand","Beide Knie leicht beugen","Aufrichten und Seite wechseln"],
  ["Stütz beide Hände an einer festen Wand ab und stell einen Fuß ein kleines Stück zurück. Beide Fersen berühren den Boden.","Beug beide Knie leicht und halte die hintere Ferse unten. Der Zug sollte unten in der Wade spürbar sein, nicht im Knie.","Richte dich langsam wieder auf, bevor du die Füße wechselst. Bleib in einer bequemen Schrittweite."],
  {farPoses:frames(calfRear,calfRearBend),source:"flexibility"});

const extSet=P(side,{3:[158,96],4:[179,95]});
const extStretch=P(extSet,{3:[157,97],4:[170,109]});
const extAssist=P(extSet,{1:[129,78],3:[144,115],4:[165,102]});
const wristExt=build("recovery-palm-down-forearm","Unterarm mit nach unten gerichteter Handfläche sanft dehnen","Regeneration","Unterarmstrecker","Kein Gerät",["forearms"],"floor",
  frames(extSet,extStretch),["Arm schräg vor den Körper","Hand locker nach unten führen","Lösen und Seite wechseln"],
  ["Halte einen Arm locker vor den Körper, die Handfläche zeigt nach unten. Der Ellenbogen bleibt weich.","Lass das Handgelenk behutsam nach unten sinken. Die andere Hand kann die Bewegung mit leichtem Kontakt begleiten, ohne kräftig zu drücken.","Löse die Stellung langsam und beweg die Hände locker. Wechsel die Seite und brich bei Schmerzen oder Kribbeln ab."],
  {farPoses:frames(extAssist,P(extAssist,{3:[149,114],4:[170,107]})),source:"wrist"});

const chairHipSet=P(frontSeat,{3:[110,110],4:[123,134],5:[107,146],6:[139,153],7:[151,154]});
const chairHipLean=P(chairHipSet,{0:[130,60],1:[114,90],3:[110,115],4:[122,145]});
const chairHip=build("recovery-seated-figure-four","Gesäß im Sitzen mit überkreuztem Bein dehnen","Regeneration","Gesäß und seitliche Hüfte","Stabiler Stuhl",["glutes abductors"],"floor",
  frames(chairHipSet,chairHipLean),["Knöchel locker auf den anderen Oberschenkel","Rumpf leicht aus der Hüfte nach vorn","Aufrichten und erst dann Fuß absetzen"],
  ["Sitz aufrecht auf einem festen Stuhl. Leg einen Knöchel auf den anderen Oberschenkel, wenn das am Knie angenehm ist.","Neig den Oberkörper mit langem Rücken geringfügig nach vorn. Halte das überkreuzte Bein locker, ohne mit der Hand aufs Knie zu drücken.","Richte dich auf und stell den Fuß wieder ab, bevor du die Seite wechselst. Nutze eine andere Dehnung, wenn das Knie unangenehm belastet wird."],
  {facing:"front",farPoses:frames(mirror(frontSeat),P(mirror(frontSeat),{0:[130,60],1:[146,90]})),equipmentPaths:wideChair});

const kneelChairSet=P(kneel,{0:[161,111],1:[146,124],3:[171,132],4:[182,108]});
const kneelChairReach=P(kneelChairSet,{0:[137,135],1:[124,141],2:[92,137],3:[171,132],4:[182,108]});
const chairReach=build("recovery-kneeling-lat-chair","Breiten Rücken mit Ellenbogen auf dem Stuhl sanft dehnen","Regeneration","Breiter Rücken und Schultergürtel","Matte und stabiler Stuhl",["lats delts"],"mat",
  frames(kneelChairSet,kneelChairReach),["Vor stabilem Stuhl knien","Becken sanft zurückführen","Gewicht wieder nach vorn bringen"],
  ["Knie dich vor einen festen Stuhl, der nicht wegrutschen kann. Leg beide Ellenbogen mit Polsterung auf der Sitzfläche ab.","Führ das Becken ein kleines Stück zurück, während die Ellenbogen liegen bleiben. Lass Kopf und Rippen ruhig.","Komm langsam nach vorn, bevor du die Arme abnimmst. Wenn Schulter oder Knie Druck melden, lass die Übung aus."],
  {farPoses:frames(P(kneelChairSet,{3:[176,136],4:[189,109]}),P(kneelChairReach,{3:[176,136],4:[189,109]})),equipmentPaths:["M166 135h51v59m-50-58v58m50-59v-52"]});

const chestMatSet=P(mat,{3:[76,165],4:[72,146]});
const chestMatLower=P(chestMatSet,{3:[72,179],4:[67,163]});
const chestMatFar=P(mat,{3:[96,171],4:[89,151]});
const chestMatFarLower=P(chestMatFar,{3:[95,183],4:[91,169]});
const groundChest=build("recovery-supine-goalpost-open","Brust in Rückenlage mit seitlich geöffneten Armen entspannen","Regeneration","Brust und vordere Schulter","Matte, bei Bedarf zwei Kissen",["chest delts"],"mat",
  frames(chestMatSet,chestMatLower),["Auf den Rücken legen und Arme anwinkeln","Arme seitlich bequem ablegen","Arme zurückholen und entspannen"],
  ["Leg dich mit aufgestellten Füßen auf den Rücken. Führ die Oberarme in einem angenehmen Winkel zur Seite und beug die Ellenbogen.","Lass die Arme sanft in Richtung Unterlage sinken. Polster sie bei Bedarf, damit du nichts nach unten drücken musst.","Hol beide Arme langsam wieder heran und leg sie neben dem Körper ab. Atme weiter ruhig und vermeide ein Hohlkreuz."],
  {facing:"up",farPoses:frames(chestMatFar,chestMatFarLower)});

arenaGuideVariety.push(thread,ankleSide,blades,hipInner,prayer,sideslide,inclineWalk,armBike,aquaSide,grape,heelCurlCardio,turnMarch,butterfly,soleus,wristExt,chairHip,chairReach,groundChest);

const spineRound=P(kneel,{0:[158,130],1:[146,115],2:[106,116]});
const spineArch=P(kneel,{0:[175,98],1:[151,128],2:[113,126]});
const spineFlow=build("mobility-cat-cow","Katze und Kuh im Vierfüßler","Mobilität","Wirbelsäule und Becken","Matte",["upperback lowback","core"],"mat",
  frames(kneel,spineRound,spineArch),["Hände und Knie aufstellen","Rücken sanft runden","Über neutral den Rücken leicht öffnen"],
  ["Stell die Hände unter die Schultern und die Knie unter die Hüften. Atme weiter ruhig und halte den Nacken lang.","Kipp das Becken langsam nach hinten und wölbe den Rücken ein Stück nach oben. Der Blick geht zur Matte.","Geh über die Mitte und lass Brustbein und Becken sanft in die andere Richtung kippen. Kein tiefes Hohlkreuz und kein Gewicht auf den Nacken."],
  {farPoses:frames(kneel,spineRound,spineArch),betweenPoses:[null,kneel],farBetweenPoses:[null,kneel],torsoCurve:[0,-22,13]});

const turnPalm=P(seat,{3:[114,111],4:[151,110]});
const turnPalmUp=P(turnPalm,{4:[151,109]});
const turnPalmDown=P(turnPalm,{4:[151,112]});
const palm=build("mobility-seated-palm-turn","Unterarm drehen: Handfläche nach oben und unten","Mobilität","Unterarm und Drehbewegung am Ellenbogen","Stabiler Stuhl",["forearms","biceps"],"floor",
  frames(turnPalm,turnPalmUp,turnPalmDown),["Ellenbogen am Körper, Daumen nach oben","Handfläche nach oben drehen","Über die Mitte nach unten drehen"],
  ["Sitz aufrecht. Beug einen Ellenbogen und halt ihn locker am Körper. Zeig mit dem Daumen nach oben, ohne fest zu greifen.","Dreh den Unterarm langsam, bis die Handfläche bequem nach oben zeigt. Der Ellenbogen bleibt am Körper.","Dreh durch die Mitte nach unten. Lass die Schulter ruhig und das Handgelenk gerade. Anschließend die Seite wechseln."],
  {farPoses:frames(P(seat,{3:[104,116],4:[117,134]}),P(seat,{3:[104,116],4:[117,134]})),equipmentPaths:chair,handTips:[[160,103],[160,116],[160,105]]});

const circleStart=P(front,{3:[102,103],4:[93,126]});
const circleOut=P(circleStart,{3:[82,82],4:[57,82]});
const circleUp=P(circleStart,{3:[100,56],4:[80,34]});
const circleBack=P(circleStart,{3:[101,94],4:[92,109]});
const armCircle=build("mobility-single-arm-circles","Einen Arm in einem kontrollierten Bogen kreisen","Mobilität","Schultergürtel","Freier Stand",["delts","upperback rotators"],"floor",
  frames(circleStart,circleUp,circleStart),["Arm locker hängen lassen","Arm über die Seite anheben","Arm kontrolliert zurückführen"],
  ["Stell dich aufrecht mit etwas Platz neben dir hin. Lass den bewegten Arm locker hängen und den Ellenbogen weich.","Führ den Arm in einem langsamen Bogen über die Seite nach oben. Heb ihn nur so weit, wie du ohne Ausweichen im Rumpf kommst.","Führ den Arm kontrolliert vor dem Körper wieder nach unten. Bleib bei einem kleinen Bogen, wenn sich die Schulter sonst hochzieht."],
  {facing:"front",farPoses:frames(mirror(front),mirror(front)),betweenPoses:[circleOut,circleBack]});

const rollSet=P(side,{3:[148,105],4:[175,105]});
const rollBack=P(rollSet,{0:[129,50],1:[126,79],2:[119,124],5:[124,157],7:[147,185]});
const rollForward=P(rollSet,{0:[145,44],1:[139,72],2:[131,119],5:[135,151],6:[138,174]});
const footRoll=build("mobility-supported-standing-foot-roll","Mit Stütze von der Ferse zum Vorfuß abrollen","Mobilität","Sprunggelenke, Waden und Fußheber","Feste Stütze",["calves shins"],"rail",
  frames(rollSet,rollBack,rollForward),["Beide Füße flach aufstellen","Gewicht auf die Fersen verlagern","Absetzen und zum Vorfuß abrollen"],
  ["Stell dich hüftbreit an eine feste Stütze und halte dich locker fest. Lass beide Fußsohlen zunächst flach am Boden.","Verlagere das Gewicht etwas auf die Fersen und heb die Fußspitzen ein kleines Stück an. Halte den Oberkörper möglichst aufrecht.","Setz die Fußspitzen wieder ab und rolle über beide Ballen, bis die Fersen leicht abheben. Kehre danach wieder zur Mitte zurück."],
  {farPoses:frames(rollSet,rollBack,rollForward),betweenPoses:[null,rollSet],farBetweenPoses:[null,rollSet]});

const sitNinety=[[128,66],[118,92],[118,153],[103,122],[100,164],[157,163],[149,184],[138,188]];
const sitNinetyFar=[[128,66],[137,92],[138,153],[155,126],[169,169],[103,167],[76,180],[68,185]];
const hipFold=P(sitNinety,{0:[145,86],1:[134,108],3:[123,143],4:[121,177]});
const hipFoldFar=P(sitNinetyFar,{0:[145,86],1:[151,109],3:[160,146],4:[168,183]});
const ninety=build("mobility-90-90-hip-hinge","Aus dem 90‑90-Sitz sanft nach vorn neigen","Mobilität","Gesäß und Hüftrotatoren","Matte und bei Bedarf ein festes Kissen",["glutes abductors","core"],"mat",
  frames(sitNinety,hipFold),["Mit beiden Knien bequem angewinkelt sitzen","Aus der Hüfte über das vordere Bein neigen","Aufrichten und Position wechseln"],
  ["Setz dich auf die Matte und leg ein gebeugtes Bein vor dir und das andere seitlich hinter dir ab. Wo nötig, stütz dich ab oder sitz etwas erhöht; kein bestimmter Winkel ist Pflicht.","Neig den Oberkörper mit langem Rücken geringfügig über das vordere Bein. Lass das Knie locker und drück es nicht zur Matte.","Richte dich wieder auf, bevor du die Seite wechselst. Lass die Position aus, wenn sie das Knie unangenehm belastet."],
  {facing:"front",farPoses:frames(sitNinetyFar,hipFoldFar)});

const towelSet=P(front,{3:[102,106],4:[111,131]});
const towelSetFar=P(mirror(front),{3:[143,66],4:[131,54]});
const towelMid=P(towelSet,{3:[100,102],4:[114,118]});
const towelMidFar=P(towelSetFar,{3:[142,65],4:[130,48]});
const towel=build("mobility-shoulder-towel-assisted-reach","Untere Hand am Handtuch ein Stück nach oben führen","Mobilität","Schulter und Oberarm","Weiches Handtuch",["rotators delts"],"floor",
  frames(towelSet,towelMid),["Handtuch hinter dem Rücken locker halten","Untere Hand ein kleines Stück anheben","Handtuch bewusst lockern und wechseln"],
  ["Leg ein weiches Handtuch hinter den Rücken. Greif oben mit einer Hand und unten mit der anderen. Halte die Schultern entspannt.","Führ die untere Hand mit leichter Hilfe ein kleines Stück nach oben. Lass sie nur so weit gleiten, wie es ohne schmerzhaften Zug geht.","Löse die Hilfe und senk die untere Hand, bevor du wechselst. Lass die Übung aus, wenn das Greifen hinter dem Rücken unangenehm ist."],
  {facing:"front",farPoses:frames(towelSetFar,towelMidFar),dynamicLine:"hands-between"});

const proneSet=[[171,161],[155,174],[113,179],[157,190],[178,191],[86,184],[58,188],[47,192]];
const proneLift=P(proneSet,{0:[172,138],1:[158,151],3:[157,188],4:[178,191]});
const proneHalf=P(proneSet,{0:[172,151],1:[157,165],3:[157,189]});
const forearmProp=build("mobility-prone-forearm-chest-lift","Brustkorb in Bauchlage mit Unterarmstütze öffnen","Mobilität","Brustwirbelsäule und Brust","Matte",["upperback chest","core"],"mat",
  frames(proneSet,proneLift,proneHalf),["Bauchlage und Unterarme ablegen","Brustbein leicht nach vorn und oben führen","Brustkorb wieder langsam absenken"],
  ["Leg dich auf den Bauch und stütz die Unterarme auf. Lass das Becken locker auf der Matte und halte den Blick schräg nach unten.","Führ das Brustbein ein kleines Stück vor und aufwärts, ohne die Schultern hochzuziehen. Heb nur so weit, dass der untere Rücken angenehm bleibt.","Senk den Brustkorb wieder ruhig ab. Bei Druck im unteren Rücken wähl eine kleinere Bewegung oder eine andere Position."],
  {farPoses:frames(P(proneSet,{3:[157,188],4:[174,190]}),P(proneLift,{3:[157,187],4:[174,190]}),P(proneHalf,{3:[157,188],4:[174,190]})),torsoCurve:[0,-7,-3]});

const chinStart=P(seat,{0:[120,49],3:[121,110],4:[139,132]});
const chinBack=P(chinStart,{0:[111,51]});
const chinHold=P(chinStart,{0:[115,50]});
const chin=build("mobility-seated-chin-glide","Kinn im Sitzen waagerecht zurückgleiten lassen","Mobilität","Nacken und Kopfhaltung","Stabiler Stuhl",["neck","upperback"],"floor",
  frames(chinStart,chinBack,chinHold),["Aufrecht sitzen und geradeaus schauen","Kinn waagerecht zurückführen","Kopf wieder locker in die Mitte bringen"],
  ["Sitz aufrecht und lass die Schultern sinken. Schau geradeaus, ohne das Kinn anzuheben.","Schieb den Kopf ein kleines Stück waagerecht nach hinten, als würdest du ein leichtes Doppelkinn machen. Nicht nach unten nicken und nicht mit der Hand drücken.","Kehre langsam zur Mitte zurück. Halte die Bewegung bewusst klein und brich bei Schmerzen oder Schwindel ab."],
  {farPoses:frames(P(chinStart,{3:[116,112],4:[132,132]}),P(chinBack,{3:[116,112],4:[132,132]}),P(chinHold,{3:[116,112],4:[132,132]})),equipmentPaths:chair,source:"neck"});

const elbowRest=P(seat,{3:[118,112],4:[132,142]});
const elbowBend=P(elbowRest,{3:[118,112],4:[130,83]});
const elbowOpen=P(elbowRest,{3:[118,112],4:[121,144]});
const elbow=build("mobility-seated-elbow-bend-and-open","Ellenbogen im Sitzen beugen und strecken","Mobilität","Ellenbogen, Bizeps und Trizeps","Stabiler Stuhl, kein Zusatzgewicht",["biceps triceps","forearms"],"floor",
  frames(elbowRest,elbowBend,elbowOpen),["Arm locker an der Seite hängen lassen","Ellenbogen beugen und Hand heranführen","Arm langsam wieder lang werden lassen"],
  ["Sitz stabil mit beiden Füßen am Boden und lass einen Arm locker an der Seite hängen. Halte kein Gewicht in der Hand.","Beug den Ellenbogen und führ die Hand in Richtung Schulter. Der Oberarm bleibt ungefähr am Körper, das Handgelenk entspannt.","Lass den Arm wieder langsam lang werden, ohne das Gelenk durchzudrücken. Wiederhole die Bewegung mit dem anderen Arm."],
  {farPoses:frames(P(seat,{1:[107,83],3:[105,109],4:[127,133]}),P(seat,{1:[107,83],3:[105,109],4:[127,133]})),equipmentPaths:chair});

arenaGuideVariety.push(spineFlow,palm,armCircle,footRoll,ninety,towel,forearmProp,chin,elbow);

const stepperA=P(side,{3:[152,96],4:[173,99],5:[141,151],6:[148,170],7:[172,174]});
const stepperB=P(stepperA,{0:[141,49],1:[136,78],5:[135,158],6:[139,179],7:[165,184]});
const stepperC=P(stepperA,{0:[142,50],1:[137,79],5:[132,163],6:[133,186],7:[160,189]});
const stepperAlt=pose=>P(pose,{3:[147,101],4:[170,102],5:[pose[5][0]-8,pose[5][1]],6:[pose[6][0]-8,pose[6][1]],7:[pose[7][0]-8,pose[7][1]]});
const stepper=build("cardio-independent-pedal-stepper","Stepper mit gegenläufigen Trittflächen","Cardio","Vordere Oberschenkel, Waden und Gesäß","Stepper mit Haltegriffen",["quads calves glutes","hamstrings core"],"floor",
  frames(stepperA,stepperB,stepperC),["Beide Füße sicher auf die Pedale","Ein Pedal kontrolliert absenken","Mit dem anderen Bein übernehmen"],
  ["Steig nach Geräteanleitung auf. Stell beide Füße mittig auf die Trittflächen und halte dich zunächst locker fest.","Belaste ein Bein, bis sein Pedal kontrolliert absinkt und das andere hochkommt. Lass die Knie weich und vermeide einen Anschlag.","Übernimm mit dem anderen Bein und finde einen gleichmäßigen Takt. Verlangsame und warte auf einen sicheren Stillstand, bevor du absteigst."],
  {farPoses:frames(stepperAlt(stepperC),stepperAlt(stepperB),stepperAlt(stepperA)),pedalPlates:true,equipmentPaths:["M100 196h101M114 192h73M181 191V95l-14 3"]});

const recumbentBase=[[97,91],[101,116],[113,155],[105,135],[127,155],[162,139],[185,160],[199,164]];
const recA=P(recumbentBase,{5:[166,139],6:[188,158],7:[202,162]});
const recB=P(recumbentBase,{5:[166,148],6:[175,167],7:[189,172]});
const recC=P(recumbentBase,{5:[162,162],6:[159,157],7:[175,161]});
const recD=P(recumbentBase,{5:[158,147],6:[174,144],7:[188,148]});
const recumbent=build("cardio-recumbent-bike","Radfahren mit abgestütztem Rücken","Cardio","Beine und Ausdauer","Sitzergometer mit Rückenlehne",["quads glutes","hamstrings calves"],"floor",
  frames(recA,recB,recC),["Sitzabstand einstellen und sicher aufsetzen","Pedal nach vorn und unten führen","Pedale rund weiterdrehen"],
  ["Schieb den Sitz so, dass dein Bein am weitesten Punkt noch leicht gebeugt bleibt. Lehn den Rücken locker an und stell beide Füße sicher auf die Pedale.","Tritt mit geringem Widerstand. Führe die Füße in einem runden Takt, ohne die Knie nach innen fallen zu lassen.","Lass ein Bein das andere im Rhythmus ablösen. Verlangsame vor dem Ende, bis die Pedale stehen."],
  {farPoses:frames(recC,recD,recA),equipmentPaths:["M77 128l22 30h43m-41 0v30h104m-25 0v-31M175 158m-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0M87 189h44m51 0h41"],pedalPlates:true});

const airSet=[[120,47],[114,77],[103,126],[138,95],[165,101],[145,140],[143,168],[161,171]];
const airSetFar=P(airSet,{3:[127,106],4:[145,112],5:[133,155],6:[132,186],7:[151,188]});
const airHalf=P(airSet,{3:[133,100],4:[154,105],5:[141,148],6:[151,175],7:[166,180]});
const airHalfFar=P(airSetFar,{3:[130,102],4:[154,105],5:[139,153],6:[124,177],7:[141,182]});
const airEnd=P(airSet,{3:[126,107],4:[146,112],5:[132,157],6:[132,186],7:[151,188]});
const airEndFar=P(airSetFar,{3:[137,95],4:[165,101],5:[145,139],6:[143,168],7:[161,171]});
const air=build("cardio-air-bike-arms-and-legs","Luftwiderstandsrad mit bewegten Griffen","Cardio","Beine, Arme und Schultergürtel","Airbike",["quads glutes delts","hamstrings triceps biceps core"],"floor",
  frames(airSet,airHalf,airEnd),["Aufrecht sitzen und Griffe sicher greifen","Pedale treten und einen Griff nach vorn führen","Mit der anderen Seite den Rhythmus übernehmen"],
  ["Stell den Sitz so ein, dass dein Bein unten leicht gebeugt bleibt. Setz dich stabil und greif beide beweglichen Griffe.","Tritt sanft an. Führ gleichzeitig einen Griff nach vorn, während der andere zu dir kommt. Halte die Schultern locker.","Wechsle die Armposition mit den Pedalen. Fang ruhig an: Beim Luftwiderstandsrad steigt die Last mit dem Tempo."],
  {farPoses:frames(airSetFar,airHalfFar,airEndFar),pedalPlates:true,leverPivots:[[167,155],[164,157]],equipmentPaths:["M80 128h34m-17 0l11 59h91m-55-1l21-36M171 165m-27 0a27 27 0 1 0 54 0a27 27 0 1 0 -54 0m-48 24h32m54 2h30"]});

const skiErgA=P(side,{0:[140,49],1:[135,76],3:[148,63],4:[174,56]});
const skiErgB=P(skiErgA,{0:[157,73],1:[147,92],2:[116,129],3:[148,109],4:[163,123],5:[136,158]});
const skiErgC=P(skiErgB,{0:[156,85],1:[146,101],2:[114,132],3:[122,124],4:[108,146],5:[134,161]});
const skiErgFar=p=>P(p,{3:[p[3][0]-7,p[3][1]+4],4:[p[4][0]-6,p[4][1]+5],6:[121,190],7:[142,194]});
const skiErg=build("cardio-skierg-double-pole","Doppelzug am SkiErg","Cardio","Rumpf, breiter Rücken und Arme","SkiErg mit zwei Griffen",["core lats triceps","glutes quads delts"],"floor",
  frames(skiErgA,skiErgB,skiErgC),["Hoch stehen und beide Griffe fassen","Rumpf neigen und Zug mit Hüfte einleiten","Griffe an den Oberschenkeln vorbeiführen"],
  ["Steh nach Geräteanleitung sicher vor dem SkiErg. Nimm die Griffe vor dir in ungefährer Kopfhöhe, die Ellenbogen bleiben leicht gebeugt.","Leite den Zug mit Rumpf und Hüfte ein. Beuge die Knie ein wenig und nutze keinen Schwung aus einem tiefen Hohlkreuz.","Führ die Griffe nach unten an den Oberschenkeln vorbei. Richte dich danach kontrolliert wieder auf, während die Griffe zurückgehen."],
  {farPoses:frames(skiErgFar(skiErgA),skiErgFar(skiErgB),skiErgFar(skiErgC)),cableAnchors:[[208,36],[216,36]],equipmentPaths:["M191 196h48m-19 0V37h-22m16 0v26h-12"]});
skiErg.exercise.source="https://www.concept2.com/skierg-start";

const millA=P(side,{3:[157,101],4:[177,95],5:[144,139],6:[158,159],7:[180,159]});
const millB=P(millA,{0:[139,49],1:[134,79],5:[139,149],6:[145,173],7:[166,175]});
const millC=P(millA,{0:[137,50],1:[132,79],5:[131,156],6:[129,188],7:[151,190]});
const millFar=p=>P(p,{3:[150,103],4:[173,98],6:[p[6][0]-8,p[6][1]+1],7:[p[7][0]-8,p[7][1]+1]});
const mill=build("cardio-stairmill-continuous","Treppenmaschine mit laufender Stufenfolge","Cardio","Gesäß, Oberschenkel und Waden","Treppenmaschine mit Handlauf",["glutes quads calves","hamstrings core"],"floor",
  frames(millA,millB,millC),["Im Stillstand sicher aufstellen","Nächste volle Stufe bewusst betreten","Mit dem anderen Fuß übernehmen"],
  ["Nutze Handlauf und Startanleitung des Geräts. Beginne mit sehr langsam laufenden Stufen und achte darauf, dass du sicher stehen kannst.","Tritt nacheinander auf die volle nächste Stufe, ohne dabei auf den Stufenkanten zu stehen. Stütz dich nicht mit dem ganzen Gewicht auf die Arme.","Übernimm mit dem anderen Fuß, ohne Stufen zu überspringen. Halte das Tempo so, dass du den Stopp sicher erreichst, und steig erst im Stillstand ab."],
  {farPoses:frames(millFar(millC),millFar(millB),millFar(millA)),equipmentPaths:["M81 194h48v-15h28v-14h28v-16h28v45zM193 149V91h-29m48 104h22"]});

const ropeSet=P(side,{0:[134,56],1:[129,85],2:[121,127],3:[142,104],4:[161,124],5:[137,158]});
const ropeHigh=P(ropeSet,{3:[148,95],4:[173,101]});
const ropeReturn=P(ropeSet,{3:[144,104],4:[163,120]});
const ropeFarA=P(ropeSet,{3:[139,109],4:[154,131],6:[122,188],7:[142,192]});
const ropeFarB=P(ropeFarA,{3:[143,100],4:[163,106]});
const ropeFarC=P(ropeFarA,{3:[142,97],4:[166,103]});
const wave=build("cardio-battle-rope-alternating-waves","Trainingsseil mit abwechselnden Wellen","Cardio","Arme, Schultergürtel und Rumpf","Geprüft befestigtes Trainingsseil",["delts forearms","biceps triceps core"],"floor",
  frames(ropeSet,ropeHigh,ropeReturn),["Beide Seilenden greifen und stabil stehen","Eine Hand anheben und Welle auslösen","Zweite Hand übernimmt, erste sinkt"],
  ["Prüfe, dass das Seil stabil fixiert ist und genug Platz hat. Greif beide Enden, steh sicher und lass die Knie leicht gebeugt.","Führ eine Hand ein kleines Stück zügig hoch und wieder ab. Lass den Oberkörper so ruhig wie möglich und zieh die Schultern nicht hoch.","Lass die andere Hand übernehmen. Kleine Wellen reichen; leg eine Pause ein, wenn der Bewegungsrhythmus unsauber wird."],
  {farPoses:frames(ropeFarA,ropeFarA,ropeFarC),farBetweenPoses:[null,ropeFarB],battleRopeAnchor:[237,192],equipmentPaths:["M235 196v-10m-5 10h10"]});
wave.exercise.source="https://www.acefitness.org/continuing-education/certified/research/7470/muscle-activation-during-battle-rope-exercises/";

const skipSet=P(front,{3:[107,104],4:[99,121],6:[120,189],7:[110,194]});
const skipAir=skipSet.map(([x,y],i)=>[x,y-(i<3||i>4?12:9)]);
const skipLand=P(skipSet,{0:[130,53],1:[116,81],2:[119,130],5:[115,162],6:[119,190]});
const skip=build("cardio-basic-jump-rope","Seilspringen mit kleinem beidbeinigen Sprung","Cardio","Waden und Fußarbeit","Passendes Springseil und rutschfester Boden",["calves quads","forearms core"],"floor",
  frames(skipSet,skipAir,skipLand),["Seil hinter den Füßen und Arme locker","Abspringen, wenn das Seil unter den Füßen durchläuft","Leise mit weichen Knien landen"],
  ["Wenn du Sprungbelastung bereits gut verträgst, starte mit dem Seil hinter den Füßen. Die Griffe bleiben seitlich und die Ellenbogen nah am Körper.","Dreh das Seil vor allem mit den Handgelenken. Hüpf nur so weit, dass das Seil durchpasst; halte Knie und Hüfte locker.","Lande leise und kontrolliert. Mach lieber kurze Durchgänge oder kreise das Seil zunächst seitlich ohne Sprung, wenn der Rhythmus noch unsicher ist."],
  {facing:"front",farPoses:frames(mirror(skipSet),mirror(skipAir),mirror(skipLand)),jumpRopeArc:[255,275,-65]});

const seatReachA=P(frontSeat,{3:[114,106],4:[122,103]});
const seatReachB=P(seatReachA,{0:[136,53],1:[122,85],3:[134,101],4:[146,91]});
const seatReachC=P(seatReachA,{0:[124,53],1:[109,85],3:[111,105],4:[115,109]});
const reachLight=build("cardio-seated-alternating-forward-reach","Arme im Sitzen im Wechsel nach vorn strecken","Cardio","Schultern, Arme und Rumpf","Fester Stuhl",["delts triceps","sides core"],"floor",
  frames(seatReachA,seatReachB,seatReachC),["Aufrecht sitzen und Arme leicht anwinkeln","Eine Hand diagonal nach vorn führen","Arm zurückholen und andere Seite übernehmen lassen"],
  ["Sitz auf einem stabilen Stuhl mit beiden Füßen am Boden. Heb beide Hände locker vor die Brust.","Streck einen Arm schräg nach vorn, ungefähr auf Brusthöhe. Halte den Ellenbogen weich und drehe den Rumpf nur leicht mit.","Bring den Arm locker zurück und wechsel die Seite. Wähle einen gleichmäßigen Rhythmus ohne Anschlag oder Zielkontakt."],
  {facing:"front",farPoses:frames(mirror(seatReachA),P(mirror(seatReachA),{0:[136,53],1:[147,85]}),mirror(seatReachB)),equipmentPaths:wideChair});

const clockA=P(front,{3:[103,101],4:[109,125],5:[112,153],6:[111,187],7:[101,194]});
const clockB=P(clockA,{5:[95,150],6:[83,173],7:[69,182]});
const clockC=P(clockA,{5:[94,156],6:[82,190],7:[68,194]});
const clockRear=P(clockA,{5:[104,159],6:[83,192],7:[73,197]});
const clock=build("cardio-three-point-foot-tap","Mit einem Fuß drei Richtungen antippen","Cardio","Hüfte, Beine und Koordination","Freier Boden und flache Markierungen",["abductors quads","calves core"],"floor",
  frames(clockA,clockB,clockRear),["Neben drei flachen Punkten aufstellen","Vorderen und seitlichen Punkt antippen","Hinteren Punkt antippen, zur Mitte und wechseln"],
  ["Markiere einen vorderen, einen seitlichen und einen leicht hinteren Punkt auf derselben Seite. Stell dich dazwischen und verlagere das Gewicht auf ein Bein.","Tipp zunächst vorne und dann seitlich mit dem freien Fuß auf, ohne das Gewicht ganz abzugeben. Komm nach jedem Tipp kontrolliert in die Mitte.","Tipp einen kleinen Schritt zurück und führe den Fuß wieder heran. Wechsel die Seite; nimm eine feste Stütze, wenn du mehr Halt brauchst."],
  {facing:"front",farPoses:frames(mirror(clockA),mirror(clockA),mirror(clockA)),betweenPoses:[null,clockC],equipmentPaths:["M69 183h14m-13 12h14m-8 9h14"]});

const hopAcrossA=P(front,{0:[114,51],1:[101,79],2:[105,130],5:[104,161],6:[104,189],7:[95,195]});
const hopAcrossB=P(hopAcrossA,{0:[128,43],1:[115,71],2:[119,120],3:[119,93],4:[125,117],5:[122,153],6:[127,175],7:[119,182]});
const hopAcrossC=P(hopAcrossA,{0:[149,53],1:[136,82],2:[140,131],5:[143,161],6:[151,189],7:[142,194]});
const pairHop=p=>p.map(([x,y],i)=>i===0?[x,y]:[x+13,y]);
const lineHop=build("cardio-two-foot-lateral-line-hop","Mit beiden Füßen seitlich über eine Bodenlinie springen","Cardio","Waden, seitliche Hüfte und Beinachse","Ebener Boden und flache Linie",["calves quads abductors","glutes core"],"floor",
  frames(hopAcrossA,hopAcrossB,hopAcrossC),["Seitlich neben einer flachen Linie stehen","Beidbeinig kurz seitwärts abheben","Leise und stabil auf der anderen Seite landen"],
  ["Nur wenn du kleine Sprünge schon kontrolliert landest: Stell dich neben eine flach markierte Linie und halte die Knie weich.","Spring mit beiden Füßen nur wenige Zentimeter seitwärts. Lass den Brustkorb nach vorn ausgerichtet und werde nicht breiter als nötig.","Lande leise auf beiden Füßen. Richte dich zur nächsten Wiederholung stabil aus. Ohne Sprung kannst du seitlich über die Linie steigen."],
  {facing:"front",farPoses:frames(pairHop(hopAcrossA),pairHop(hopAcrossB),pairHop(hopAcrossC)),equipmentPaths:["M131 182l-5 15"]});

const jack2Base=P(front,{3:[109,105],4:[112,132],5:[119,159],6:[121,190],7:[115,194]});
const jack2Air=P(jack2Base,{0:[130,36],1:[115,65],2:[115,113],3:[89,57],4:[80,36],5:[95,145],6:[87,175],7:[75,181]});
const jack2Land=P(jack2Air,{0:[130,48],1:[115,78],2:[115,128],3:[87,76],4:[68,52],5:[92,162],6:[80,189],7:[67,194]});
const jumpJack=build("cardio-controlled-jumping-jack","Hampelmann mit leichter Landung","Cardio","Seitliche Hüfte, Waden und Schultergürtel","Freier, ebener Boden",["abductors calves delts","quads core"],"floor",
  frames(jack2Base,jack2Air,jack2Land),["Füße nah und Arme unten halten","Klein nach außen springen und Arme anheben","Seitlich weich landen und wieder schließen"],
  ["Wenn du Sprünge gut verträgst, stell die Füße locker nebeneinander und räum genügend Platz um dich herum frei.","Spring klein nach außen und heb beide Arme in einem angenehmen Bogen an. Es ist nicht nötig, die Hände oben zusammenzubringen.","Lande leise mit leicht gebeugten Knien. Schließ die Füße kontrolliert. Ohne Sprung ist der Step Jack die passende Alternative."],
  {facing:"front",farPoses:frames(mirror(jack2Base),mirror(jack2Air),mirror(jack2Land))});

const vStart=P(front,{3:[101,106],4:[104,130],5:[118,157],6:[120,190],7:[111,194]});
const vFirst=P(vStart,{0:[126,47],1:[111,76],2:[111,123],5:[100,151],6:[88,179],7:[75,184]});
const vWide=P(vFirst,{5:[98,155],6:[88,181],7:[75,185],4:[101,123]});
const vStep=build("cardio-v-step-floor","V‑Schritt auf ebenem Boden","Cardio","Seitliche Hüfte, Beine und Rhythmus","Freie, rutschfeste Fläche",["abductors quads glutes","calves core"],"floor",
  frames(vStart,vFirst,vWide),["Mit beiden Füßen in der Mitte starten","Mit einem Fuß diagonal nach vorn öffnen","Anderen Fuß breit nachsetzen, dann zurückschließen"],
  ["Stell dich aufrecht auf eine freie Fläche und beginne mit beiden Füßen nah beieinander. Lass die Knie locker.","Setz einen Fuß schräg nach vorn außen. Folge dann mit dem zweiten Fuß zur anderen Seite, sodass beide Füße kurz ein V formen.","Geh mit beiden Füßen nacheinander zum Ausgangspunkt zurück. Wechsel das führende Bein und bleib bei kleinen Schritten ohne Sprung."],
  {facing:"front",farPoses:frames(mirror(vStart),mirror(vStart),mirror(vWide)),equipmentPaths:["M112 196l-32-14m68 14 32-14"]});

const waterJogStart=P(side,{3:[125,100],4:[120,117],5:[130,155]});
const waterJogLift=P(waterJogStart,{3:[147,98],4:[160,108],5:[160,137],6:[146,165],7:[158,175]});
const waterJogNext=P(waterJogStart,{3:[121,104],4:[112,112],5:[129,159],6:[128,189],7:[150,194]});
const waterJog=build("cardio-shallow-water-jog-in-place","Im flachen Wasser locker auf der Stelle joggen","Cardio","Beine, Hüfte und Ausdauer","Freigegebenes Becken mit sicherem Bodenkontakt",["hipflexors quads calves","glutes core"],"floor",
  frames(waterJogStart,waterJogLift,waterJogNext),["Sicheren Stand im flachen Wasser einnehmen","Ein Knie leicht heben und Arme mitführen","Fuß wieder aufsetzen und Bein wechseln"],
  ["Wähle einen freigegebenen, ruhigen Beckenbereich, in dem du sicher stehen kannst. Beginne aufrecht mit lockeren Armen.","Heb ein Knie ein kleines Stück an und schwing die Arme im Wasser mit. Bleib ungefähr an Ort und Stelle und vermeide ein hohes Hüpfen.","Setz den Fuß wieder auf und wechsel locker. Geh stattdessen auf der Stelle, wenn du beim schnelleren Wechsel den sicheren Bodenkontakt verlierst."],
  {farPoses:frames(P(waterJogStart,{6:[122,188],7:[143,194]}),P(waterJogNext,{6:[121,189],7:[142,194]}),P(waterJogLift,{6:[140,162],7:[153,174]})),equipmentPaths:["M29 119q12-5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0"]});

const platformA=P(front,{0:[103,53],1:[91,79],2:[94,127],5:[97,151],6:[104,171],7:[116,178]});
const platformB=P(platformA,{0:[130,43],1:[118,72],2:[123,111],5:[112,144],6:[111,174],7:[102,178]});
const platformC=P(platformA,{0:[155,51],1:[143,78],2:[145,126],5:[138,155],6:[130,175],7:[122,178]});
const platformFarA=P(mirror(front),{0:[103,53],1:[117,79],2:[115,127],5:[104,157],6:[92,189],7:[101,194]});
const platformFarB=P(mirror(front),{0:[130,43],1:[142,72],2:[137,111],5:[147,144],6:[148,174],7:[158,178]});
const platformFarC=P(mirror(front),{0:[155,51],1:[169,78],2:[166,126],5:[170,157],6:[182,189],7:[195,194]});
const over=build("cardio-lateral-step-over-platform","Seitlich über eine niedrige Step-Plattform steigen","Cardio","Seitliche Hüfte, Oberschenkel und Waden","Niedrige, rutschfeste Step-Plattform",["quads glutes abductors","calves core"],"floor",
  frames(platformA,platformB,platformC),["Neben der Plattform seitlich aufstellen","Mit beiden Füßen nacheinander oben aufsetzen","Auf der anderen Seite kontrolliert absteigen"],
  ["Wähle eine niedrige, standfeste Plattform und stell dich seitlich daneben. Beginne ohne Zusatzgewicht und ohne Sprung.","Steig mit dem nahen Fuß vollständig auf und hol den zweiten Fuß nach. Lass die Knie ungefähr in Richtung der Fußspitzen zeigen.","Steig auf der anderen Seite Fuß für Fuß ab. Wiederhole erst im eigenen Tempo und verzichte auf die Plattform, wenn du nicht stabil auftrittst."],
  {facing:"front",farPoses:frames(platformFarA,platformFarB,platformFarC),equipmentPaths:["M98 193v-15h65v15z"]});

const rearTapA=P(side,{3:[130,104],4:[142,127]});
const rearTapB=P(rearTapA,{0:[150,49],1:[141,76],2:[126,124],3:[137,104],4:[148,124],5:[107,158],6:[92,182],7:[87,195]});
const rearTapC=P(rearTapA,{3:[141,96],4:[152,106],5:[123,154],6:[123,182],7:[143,192]});
const rearTap=build("cardio-rear-toe-tap-with-reach","Fuß nach hinten tippen und Gegenarm heben","Cardio","Gesäß, Schultergürtel und Koordination","Freie, rutschfeste Fläche",["glutes delts","calves core"],"floor",
  frames(rearTapA,rearTapB,rearTapC),["Aufrecht mit weichen Knien stehen","Einen Fuß nach hinten tippen und Gegenarm anheben","Fuß kontrolliert zurückführen und wechseln"],
  ["Steh aufrecht und lass genug Platz hinter dir. Stell die Füße etwa hüftbreit auf und beug die Knie leicht.","Tipp einen Fuß hinten auf, ohne das gesamte Gewicht zu verlagern. Heb den gegenüberliegenden Arm bequem nach vorn oben.","Komm mit Arm und Fuß ruhig zur Mitte zurück und wechsel die Seite. Du musst weder tief beugen noch den Arm weit über den Kopf führen."],
  {farPoses:frames(P(rearTapA,{3:[141,101],4:[150,124],6:[123,189],7:[142,194]}),P(rearTapA,{0:[150,49],1:[140,76],3:[153,64],4:[175,48],6:[123,189],7:[142,194]}),P(rearTapA,{3:[135,107],4:[142,128],5:[120,158],6:[111,182],7:[105,195]}))});

const seatSideA=P(frontSeat,{3:[97,108],4:[90,132]});
const seatSideB=P(seatSideA,{0:[114,59],1:[101,90],3:[89,118],4:[80,142],5:[109,146],6:[103,175],7:[94,186]});
const seatSideC=P(seatSideA,{0:[144,59],1:[128,89],3:[120,111],4:[120,133]});
const chairSide=build("cardio-seated-side-knee-and-rib","Knie im Sitzen heben und die Seite leicht annähern","Cardio","Seitlicher Rumpf und vordere Hüfte","Stabiler Stuhl",["sides hipflexors","quads core"],"floor",
  frames(seatSideA,seatSideB,seatSideC),["Sicher sitzen und Füße aufstellen","Ein Knie heben, Rippen derselben Seite leicht annähern","Aufrichten und die andere Seite übernehmen lassen"],
  ["Setz dich auf einen stabilen Stuhl. Stell beide Füße auf und halte die Hände locker neben dem Körper oder am Sitz.","Heb ein Knie wenige Zentimeter an und neig den oberen Rumpf sanft zu dieser Seite. Knie und Hand müssen sich nicht berühren.","Setz den Fuß wieder ab, richte dich auf und wechsel. Wähle einen ruhigen Rhythmus und lass die Bewegungen klein, damit du sicher sitzen bleibst."],
  {facing:"front",farPoses:frames(mirror(seatSideA),mirror(seatSideC),mirror(seatSideB)),equipmentPaths:wideChair});

arenaGuideVariety.push(stepper,recumbent,air,skiErg,mill,wave,skip,reachLight,clock,lineHop,jumpJack,vStep,waterJog,over,rearTap,chairSide);

const rollerSource="https://www.acefitness.org/resources/everyone/blog/5624/foam-rolling-101/";
const recoveryGuide=(slug,name,focus,equipment,anatomy,scene,poses,labels,cues,draw={})=>build(
  "recovery-"+slug,name,"Regeneration",focus,equipment,anatomy,scene,poses,labels,cues,draw,
);
const markSource=(entry,source)=>{entry.exercise.source=source;return entry;};
const seatedSupport=[[79,114],[85,141],[110,174],[64,165],[52,193],[146,171],[185,174],[201,166]];
const seatedSlide=(pose,dx)=>pose.map(([x,y],i)=>i===4?[x,y]:[x+dx,y]);
const stableSole=P(seatedSupport,{5:[123,143],6:[129,190],7:[147,194]});
const calfRoll=markSource(recoveryGuide("roller-calf","Wade mit weicher Rolle sanft ausrollen","Wade","Matte und weiche Faszienrolle",["calves"],"mat",
  frames(seatedSlide(seatedSupport,-8),seatedSlide(seatedSupport,8),seatedSlide(seatedSupport,-4)),["Wade auf die Rolle legen","Unterschenkel langsam verschieben","Wade wieder Richtung Start bewegen"],
  ["Sitz auf einer Matte und leg den fleischigen Teil einer Wade auf eine weiche Rolle. Das andere Bein steht auf und die Hände stützen dich.","Verschieb den Unterschenkel ein kleines Stück vor und zurück. Bleib zwischen Knöchel und Kniekehle und halte den Druck leicht.","Führ das Bein ruhig Richtung Start zurück. Nimm es erst danach von der Rolle und wechsel die Seite. Pausiere bei unangenehmem Druck, Taubheit oder Kribbeln."],
  {farPoses:frames(stableSole,stableSole,stableSole),recoveryPad:{kind:"roller",at:[163,186]}}),rollerSource);

const quadRollA=[[166,151],[149,164],[105,171],[154,183],[168,192],[83,172],[61,188],[49,192]];
const quadRollB=P(quadRollA,{0:[172,151],1:[157,165],2:[120,171],3:[160,183],5:[92,171],6:[70,188],7:[58,193]});
const quadRollC=P(quadRollA,{0:[157,151],1:[142,165],2:[95,170],3:[149,182],5:[82,171],6:[57,188],7:[44,192]});
const quadRoll=markSource(recoveryGuide("roller-front-thigh","Oberschenkelvorderseite mit weicher Rolle ausrollen","Vorderer Oberschenkel","Matte und weiche Faszienrolle",["quads"],"mat",
  frames(quadRollA,quadRollB,quadRollC),["Unterarme aufstützen und Rolle unter den Oberschenkel","Ruhig über die Oberschenkelmitte rollen","Körper kontrolliert zurückführen"],
  ["Leg dich auf den Bauch, stütz dich auf die Unterarme und leg die weiche Rolle quer unter die fleischige Mitte der Oberschenkel.","Beweg den Körper langsam ein kleines Stück vor. Halte den Bauch ruhig und bleib von Hüftknochen und Kniescheiben weg.","Geh kontrolliert wieder zurück. Nimm danach das Gewicht von der Rolle und steh in Ruhe auf. Wenn Unterarme oder Rücken unangenehm belastet werden, lass es aus."],
  {farPoses:frames(P(quadRollA,{6:[67,190],7:[54,195]}),P(quadRollB,{6:[76,190],7:[65,195]}),P(quadRollC,{6:[63,190],7:[50,195]})),recoveryPad:{kind:"roller",at:[95,185]}}),rollerSource);

const seatHam=[[80,113],[86,141],[110,168],[66,166],[52,193],[153,164],[188,184],[208,186]];
const hamFar=P(seatHam,{5:[128,145],6:[134,189],7:[152,194]});
const hamRoll=markSource(recoveryGuide("roller-back-thigh","Oberschenkelrückseite im Sitz sanft ausrollen","Hinterer Oberschenkel","Matte und weiche Faszienrolle",["hamstrings"],"mat",
  frames(seatHam,seatedSlide(seatHam,9),seatedSlide(seatHam,2)),["Rolle unter die Mitte des Oberschenkels legen","Gewicht leicht nach vorn bewegen","Oberschenkel wieder etwas zurückrollen"],
  ["Sitz abgestützt auf der Matte. Leg die weiche Rolle unter die Mitte eines Oberschenkels und stell den anderen Fuß auf.","Verlagere das Gewicht leicht, damit die Rolle ein kleines Stück unter dem hinteren Oberschenkel wandert. Die Kniekehle bleibt frei.","Roll ein kleines Stück zurück. Stell danach beide Füße auf und nimm den Druck weg. Mach die Bewegung kleiner oder lass sie aus, wenn die Hände oder Schultern unangenehm belastet werden."],
  {farPoses:frames(hamFar,hamFar,hamFar),recoveryPad:{kind:"roller",at:[135,183]}}),rollerSource);

const gluteOn=[[94,111],[101,137],[122,166],[75,166],[65,193],[146,149],[164,179],[182,184]];
const gluteNear=P(gluteOn,{0:[102,116],1:[106,139],2:[130,167],3:[80,167],5:[155,149],6:[169,179]});
const gluteFar=P(gluteOn,{1:[108,139],3:[89,167],4:[72,192],5:[150,156],6:[145,190],7:[164,195]});
const gluteRoll=markSource(recoveryGuide("roller-glutes","Gesäß auf weicher Rolle sanft abrollen","Gesäß","Matte und weiche Faszienrolle",["glutes abductors"],"mat",
  frames(gluteOn,gluteNear,P(gluteOn,{0:[91,111],2:[117,168],5:[140,151]})),["Stabil auf die Rolle setzen","Gewicht ein wenig zur weichen Gesäßseite verlagern","Becken wieder zur Mitte führen"],
  ["Sitz mit aufgestellten Füßen auf einer weichen Rolle. Stütz dich locker mit den Händen ab und bleib stabil.","Verlagere das Becken nur leicht zur weichen Gesäßseite und roll ein kleines Stück vor oder zurück. Lass Kreuzbein und Steißbein frei.","Richte dich wieder mittig auf. Nimm erst danach das Gewicht von der Rolle. Wechsel sanft und lass die Übung aus, wenn du dich nicht sicher abstützen kannst."],
  {farPoses:frames(gluteFar,P(gluteFar,{2:[130,167]}),gluteFar),recoveryPad:{kind:"roller",at:[122,183]}}),rollerSource);

const backRollA=[[72,140],[91,157],[135,171],[76,133],[69,145],[161,140],[179,188],[199,193]];
const backRollB=P(backRollA,{0:[64,136],1:[78,153],2:[124,167],5:[155,137],6:[174,188],7:[194,193]});
const backRollC=P(backRollA,{0:[70,140],1:[88,156],2:[134,170],5:[160,139],6:[179,188],7:[199,193]});
const backRoll=markSource(recoveryGuide("roller-upper-back-supported","Nur den oberen Rücken kurz und sanft abrollen","Oberer Rücken","Matte und weiche Faszienrolle",["upperback"],"mat",
  frames(backRollA,backRollB,backRollC),["Rolle quer unter die Schulterblattzone legen","Mit kleinen Fußschritten wenige Zentimeter verlagern","Zur Mitte zurückrollen und ruhig bleiben"],
  ["Leg die Rolle quer unter den oberen Rücken, auf Höhe der Schulterblätter. Stell die Füße auf und stütz den Kopf locker mit den Händen.","Verlager dein Gewicht mit kleinen Fußschritten. Bleib in der oberen Rückenregion; roll nicht auf Nacken oder Lendenwirbelsäule.","Kehre langsam zur Mitte zurück. Setz dich erst danach über die Seite auf. Der Druck bleibt sanft; bei Atemdruck, Schmerzen oder Unsicherheit die Übung auslassen."],
  {facing:"up",farPoses:frames(backRollA,backRollB,backRollC),recoveryPad:{kind:"roller",at:[96,176]}}),rollerSource);

const footBallA=P(seat,{5:[154,140],6:[162,184],7:[184,188]});
const footBallB=P(footBallA,{5:[160,142],6:[171,183],7:[193,188]});
const footBallC=P(footBallA,{5:[151,141],6:[159,184],7:[181,188]});
const footBall=recoveryGuide("soft-ball-sole","Fußsohle im Sitzen über einen weichen Ball führen","Fußsohle","Stabiler Stuhl und weicher Ball",["feet"],"floor",
  frames(footBallA,footBallB,footBallC),["Ball unter den Mittelfuß legen","Fuß sanft vor und zurück bewegen","Fuß wieder zur Mitte führen"],
  ["Sitz auf einem stabilen Stuhl und leg einen weichen Ball unter die Mitte einer Fußsohle. Das andere Bein gibt Bodenkontakt.","Beweg den Fuß langsam über den Ball. Lass den Druck leicht und bleib weg von schmerzhaften Stellen und den Zehengelenken.","Führ den Fuß langsam über die Ballmitte zurück. Nimm ihn erst danach vom Ball und stell ihn flach auf. Wechsel die Seite und lass die Übung bei unangenehmer Druckempfindlichkeit weg."],
  {farPoses:frames(seat,seat,seat),equipmentPaths:chair,recoveryPad:{kind:"ball",at:[175,193]}});

const wallBallA=P(side,{0:[109,54],1:[104,81],2:[115,127],3:[121,107],4:[130,121]});
const wallBallB=P(wallBallA,{0:[113,59],1:[108,87],2:[120,132],5:[132,158]});
const wallBallC=P(wallBallA,{0:[105,49],1:[103,77],2:[115,123],5:[130,154]});
const wallBall=recoveryGuide("soft-ball-wall-upper-back","Oberen Rücken mit weichem Ball an der Wand lockern","Seitlich am oberen Rücken","Feste Wand und weicher Ball",["upperback"],"floor",
  frames(wallBallA,wallBallB,wallBallC),["Ball neben dem Schulterblatt zwischen Rücken und Wand","Kleine Bewegung über die Beine","Wieder ein kleines Stück aufrichten"],
  ["Leg einen weichen Ball zwischen eine feste Wand und den fleischigen Bereich neben einem Schulterblatt. Stell beide Füße sicher auf.","Beug und streck die Knie minimal, sodass der Ball nur ein kleines Stück wandert. Vermeide direkten Druck auf Wirbelsäule, Schulterblattkante und Nacken.","Richte dich ruhig wieder etwas auf. Geh erst danach von der Wand weg und nimm den Ball ab. Lass den Druck eher zu leicht als zu stark und wiederhol auf der anderen Seite nur bei angenehmem Gefühl."],
  {farPoses:frames(wallBallA,wallBallB,wallBallC),equipmentPaths:["M84 195V34"],recoveryPad:{kind:"ball",at:[94,91]}});

const neckFrontA=P(seat,{0:[122,50],3:[117,110],4:[135,130]});
const neckFrontB=P(neckFrontA,{0:[133,62]});
const neckFrontC=P(neckFrontA,{0:[126,55]});
const neckFront=recoveryGuide("seated-neck-forward-release","Nacken bei sanfter Kopfneigung nach vorn entspannen","Hinterer Nacken","Stabiler Stuhl",["neck","upperback"],"floor",
  frames(neckFrontA,neckFrontB,neckFrontC),["Aufrecht sitzen und Schultern sinken lassen","Kinn behutsam Richtung Brust führen","Kopf langsam wieder aufrichten"],
  ["Sitz mit beiden Füßen am Boden und lass die Schultern locker. Lass den Blick zunächst geradeaus gerichtet.","Führ das Kinn langsam ein kleines Stück zur Brust. Lass die Hände liegen und zieh nicht am Kopf.","Richte den Kopf ruhig wieder auf. Bei Schwindel, Kribbeln oder unangenehmem Zug sofort aus der Stellung gehen."],
  {farPoses:frames(seat,seat,seat),equipmentPaths:chair,source:"neck"});

const wallArmA=P(side,{0:[125,46],1:[119,75],2:[123,123],3:[106,105],4:[92,127]});
const wallArmB=P(wallArmA,{0:[133,47],1:[128,75],2:[126,124],3:[109,103]});
const wallArmC=P(wallArmA,{0:[127,48],1:[122,76],3:[112,106],4:[96,130]});
const bicepWall=recoveryGuide("biceps-wall-low-reach","Vorderen Oberarm mit niedriger Wandstütze dehnen","Bizeps und vordere Schulter","Feste Wand",["biceps delts"],"floor",
  frames(wallArmA,wallArmB,wallArmC),["Hand niedrig und seitlich an die Wand legen","Brustkorb ein kleines Stück wegdrehen","Zurückdrehen und die Hand lösen"],
  ["Stell dich seitlich vor eine feste Wand. Leg eine Hand niedrig und etwas hinter dem Körper an die Wand, Ellenbogen nicht durchdrücken.","Dreh den Brustkorb nur ein kleines Stück von der Hand weg. Ein leichter Zug vorne am Oberarm genügt; die Schulter bleibt unten.","Dreh dich zurück und nimm die Hand ab. Lass die Übung aus, wenn sich die Schulter dabei unsicher oder schmerzhaft anfühlt."],
  {farPoses:frames(side,side,side),equipmentPaths:["M88 195V45"]});

const shinSet=P(side,{3:[147,100],4:[172,104],5:[124,160],6:[110,175],7:[111,194]});
const shinMove=P(shinSet,{0:[145,51],1:[139,80],2:[130,129],5:[126,161],6:[110,177]});
const shinEnd=P(shinSet,{5:[127,158],6:[117,187],7:[140,193]});
const shin=recoveryGuide("supported-front-shin","Fußrücken und vorderes Schienbein im Stand sanft dehnen","Fußrücken und Schienbeinmuskulatur","Feste Stütze",["feet shins"],"rail",
  frames(shinSet,shinMove,shinEnd),["Festhalten und einen Fuß leicht nach hinten setzen","Fußrücken ohne Körpergewicht entspannen","Fuß absetzen und locker bewegen"],
  ["Halt dich an einer festen Stütze. Setz einen Fuß leicht zurück und lass die Zehen locker Richtung Boden zeigen. Der vordere Fuß trägt dein Gewicht.","Lass nur einen kleinen Zug am Fußrücken oder vorn am Schienbein entstehen. Drück die Zehen nicht mit dem ganzen Gewicht in den Boden.","Hol den Fuß wieder nach vorn und stell ihn ganz ab. Wechsel die Seite oder lass die Übung bei Druck auf den Zehen aus."],
  {farPoses:frames(side,side,side)});

const splitHip=P(side,{3:[153,100],4:[175,104],5:[145,154],6:[148,188],7:[172,194]});
const splitHipFar=P(side,{5:[111,158],6:[97,184],7:[112,194]});
const splitSoft=P(splitHip,{0:[142,49],1:[139,79],2:[134,132],5:[153,158]});
const splitSoftFar=P(splitHipFar,{2:[134,132],5:[122,162]});
const hipStanding=recoveryGuide("standing-hip-flexor-supported","Vordere Hüfte im Stand sanft öffnen","Hüftbeuger","Feste Stütze",["hipflexors","quads"],"rail",
  frames(splitHip,splitSoft,P(splitHip,{2:[128,126],5:[147,155]})),["Kleine Schrittstellung wählen und festhalten","Becken sanft nach vorn und aufrecht führen","Gewicht zurücknehmen und Seite wechseln"],
  ["Halt dich an einer festen Stütze und setz einen Fuß etwas nach hinten. Lass das hintere Knie weich und den Oberkörper aufrecht.","Führ das Becken ein kleines Stück vor, ohne den unteren Rücken stärker zu krümmen. Der Zug bleibt vorne an der Hüfte des hinteren Beins.","Nimm das Gewicht langsam zurück und stell die Füße wieder zusammen. Diese Variante braucht keinen Kniestand."],
  {farPoses:frames(splitHipFar,splitSoftFar,splitHipFar)});

const toeRest=P(seat,{3:[129,137],4:[163,167],5:[154,141],6:[151,167],7:[171,171]});
const toeLift=P(toeRest,{0:[125,69],1:[122,99],3:[134,136],4:[169,164],7:[171,166]});
const toeOut=P(toeRest,{3:[132,129],4:[145,147],6:[149,189],7:[169,194]});
const toeStretch=recoveryGuide("seated-toe-extension","Zehen im Sitzen sanft anheben","Zehen und Fußsohle","Stabiler Stuhl",["feet"],"floor",
  frames(toeRest,toeLift,toeOut),["Fuß bequem ablegen","Zehen mit leichtem Handkontakt bewegen","Hand lösen und Fuß absetzen"],
  ["Sitz auf einem festen Stuhl und leg einen Fuß so ab, dass du ihn bequem erreichst. Falls du dich stark bücken müsstest, lass die Übung aus.","Führ die Zehen mit leichtem Handkontakt ein kleines Stück nach oben, ohne an einzelnen Zehen zu ziehen. Der Fuß bleibt entspannt.","Löse die Hand und stell den Fuß wieder flach auf. Wechsel nur, wenn Bewegungsweg und Griff angenehm sind."],
  {farPoses:frames(seat,seat,seat),equipmentPaths:chair});

const fingersStart=P(seat,{3:[120,108],4:[146,107]});
const fingersClose=P(fingersStart,{4:[143,105]});
const fingersOpen=P(fingersStart,{4:[147,106]});
const fingerRelease=recoveryGuide("seated-finger-open-close","Hände im Sitzen locker öffnen und schließen","Hände und Unterarme","Stabiler Stuhl",["hands","forearms"],"floor",
  frames(fingersStart,fingersClose,fingersOpen),["Unterarm locker abstützen","Finger ohne Druck zur Hand führen","Finger langsam wieder öffnen"],
  ["Sitz bequem und stütz den Unterarm auf dem Oberschenkel oder einer Armlehne ab. Lass das Handgelenk ungefähr gerade.","Führ die Finger locker zur Handfläche, ohne daraus eine fest gepresste Faust zu machen. Lass den Daumen außen entspannt.","Öffne die Finger langsam wieder und senk die Hand. Wähle eine kleine Bewegung, wenn die Finger steif oder druckempfindlich sind."],
  {farPoses:frames(seat,seat,seat),equipmentPaths:chair,handTips:[[154,101],[147,109],[159,102]]});

const hugA=P(frontSeat,{3:[91,96],4:[102,91]});
const hugB=P(hugA,{0:[130,58],1:[119,89],3:[108,101],4:[144,89]});
const hugC=P(hugA,{1:[116,85],3:[94,106],4:[105,115]});
const hugFar=P(mirror(hugA),{0:[130,58],1:[141,89],3:[151,103],4:[119,91]});
const upperHug=recoveryGuide("seated-upper-back-hug","Oberen Rücken mit einer lockeren Umarmung öffnen","Schulterblattzone und oberer Rücken","Stabiler Stuhl",["upperback","delts"],"floor",
  frames(hugA,hugB,hugC),["Aufrecht sitzen und Arme leicht öffnen","Arme locker kreuzen und Oberfläche des Rückens weiten","Arme ohne Druck wieder lösen"],
  ["Sitz mit beiden Füßen am Boden. Heb beide Arme ein kleines Stück vor dem Körper und lass die Schultern locker.","Leg die Hände locker in Richtung der gegenüberliegenden Oberarme. Lass die Schulterblätter etwas auseinandergehen, ohne den Kopf weit nach vorn zu drücken.","Öffne die Arme langsam wieder und senk sie. Atme bequem weiter und zwing die Hände nicht bis zu den Schultern."],
  {facing:"front",farPoses:frames(mirror(hugA),hugFar,mirror(hugC)),equipmentPaths:wideChair});

const ribSide=[[69,177],[92,175],[135,179],[96,154],[86,145],[163,179],[196,185],[215,189]];
const ribSideReach=P(ribSide,{1:[89,173],3:[67,153],4:[49,157]});
const ribSideEnd=P(ribSide,{3:[87,162],4:[82,154]});
const rib=recoveryGuide("side-lying-rib-reach","Seitlichen Brustkorb in Seitenlage sanft verlängern","Seitlicher Rumpf und breiter Rücken","Matte, Kopfkissen und weiche Armauflage",["sides lats"],"mat",
  frames(ribSide,ribSideReach,ribSideEnd),["Seitlich mit Kopfstütze bequem hinlegen","Oberen Arm über die Kopfseite verlängern","Arm langsam wieder an den Körper führen"],
  ["Leg dich seitlich hin und stütz den Kopf ab. Die Knie dürfen etwas gebeugt bleiben; der Brustkorb zeigt nach vorn.","Führ den oberen Arm in Richtung Kopf und leg ihn bei Bedarf auf einem Kissen ab. Spür einen leichten seitlichen Zug, ohne den Oberkörper aufzudrehen.","Hol den Arm zurück und roll erst dann vorsichtig auf die andere Seite. Lass den Arm niedriger, wenn es in der Schulter angenehmer ist."],
  {facing:"up",farPoses:frames(P(ribSide,{3:[90,189],4:[106,191]}),P(ribSide,{3:[90,189],4:[106,191]}),P(ribSide,{3:[90,189],4:[106,191]})),equipmentPaths:["M40 195q3-12 12-10h23q9 1 11 10"]});

const proneBreathA=[[172,170],[152,179],[115,181],[162,188],[185,190],[90,185],[61,190],[50,193]];
const proneBreathB=P(proneBreathA,{1:[153,176],2:[115,179],3:[162,186]});
const proneBreathC=P(proneBreathA,{1:[152,180],2:[115,182]});
const bellyBreath=recoveryGuide("prone-resting-breath","Bauchlage mit abgestützter Stirn und ruhiger Atmung","Brustkorb und Rumpf","Matte und gefaltetes Handtuch",["chest core"],"mat",
  frames(proneBreathA,proneBreathB,proneBreathC),["Stirn bequem ablegen und Schultern lösen","Einatmen, seitliche Rippen wahrnehmen","Atmung ruhig wieder hinausfließen lassen"],
  ["Leg dich bequem auf den Bauch und stütz die Stirn so ab, dass Nase und Mund frei bleiben. Halt die Nackenposition angenehm.","Atme in deinem normalen Rhythmus und nimm wahr, ob sich die Rippen seitlich leicht bewegen. Du musst nicht möglichst viel Luft einatmen.","Atme ohne Pressen aus und bleib nur so lange, wie die Position angenehm ist. Setz dich stattdessen hin, wenn sich die Bauchlage unangenehm anfühlt."],
  {farPoses:frames(proneBreathA,proneBreathB,proneBreathC),torsoCurve:[0,-6,1],equipmentPaths:["M159 188q5-7 12-7h14q7 1 9 7"],source:"breathing"});

const pendStart=[[147,75],[132,94],[103,129],[133,124],[138,152],[128,157],[124,188],[146,194]];
const pendFront=P(pendStart,{3:[139,121],4:[156,145]});
const pendRear=P(pendStart,{3:[124,120],4:[113,144]});
const pendFar=P(pendStart,{1:[134,95],3:[155,102],4:[177,111],6:[119,189],7:[140,194]});
const pendulum=recoveryGuide("supported-arm-pendulum","Arm im unterstützten Stand locker pendeln lassen","Schultergürtel","Stabiler Tisch",["delts","upperback"],"floor",
  frames(pendStart,pendFront,pendRear),["Mit einer Hand abstützen und den anderen Arm hängen lassen","Den lockeren Arm leicht nach vorn pendeln lassen","Klein zurückpendeln lassen und still werden"],
  ["Stütz dich mit einer Hand an einem festen Tisch ab, beug die Hüfte etwas und lass den anderen Arm locker nach unten hängen.","Verlagere dein Gewicht minimal, sodass der freie Arm ein kleines Stück nach vorn pendelt. Heb ihn nicht aktiv mit der Schulter hoch.","Lass den Arm sanft zurückpendeln und wieder still werden. Richte dich auf, bevor du wechselst; kein Gewicht und kein großer Schwung."],
  {farPoses:frames(pendFar,pendFar,pendFar),equipmentPaths:["M168 114h46v81m-44-80v80"]});

const palmMassageA=P(frontSeat,{3:[109,104],4:[124,104]});
const palmMassageB=P(palmMassageA,{4:[122,104]});
const palmMassageC=P(palmMassageA,{3:[107,105],4:[123,109]});
const palmFar=P(mirror(palmMassageA),{3:[143,104],4:[138,110]});
const handMassage=recoveryGuide("seated-palm-self-massage","Handfläche im Sitzen sanft ausstreichen","Handfläche und Unterarme","Stabiler Stuhl",["hands"],"floor",
  frames(palmMassageA,palmMassageB,palmMassageC),["Eine Hand mit Handfläche nach oben ablegen","Mit dem anderen Daumen locker ausstreichen","Druck lösen und die Handseite wechseln"],
  ["Sitz bequem und lass einen Unterarm auf den Oberschenkel oder die Armlehne sinken. Dreh die Handfläche locker nach oben.","Streich mit dem anderen Daumen sanft über die Handfläche. Bleib an der Oberfläche und drück nicht auf Gelenke, wunde Stellen oder den Handgelenkkanal.","Nimm den Druck weg und öffne beide Hände kurz, bevor du wechselst. Bei Kribbeln oder Schmerzen die Massage auslassen."],
  {facing:"front",farPoses:frames(palmFar,P(palmFar,{4:[128,107]}),P(palmFar,{4:[133,111]})),equipmentPaths:wideChair,handTips:[[133,104],[132,103],[133,103]]});

const armBreathA=P(front,{3:[103,106],4:[107,136]});
const armBreathB=P(armBreathA,{3:[92,96],4:[73,102]});
const armBreathC=P(armBreathA,{3:[103,109],4:[110,129]});
const armBreath=recoveryGuide("standing-soft-arm-breath","Arme mit ruhiger Atmung sanft heben und senken","Schultergürtel und Brustkorb","Freier Stand, bei Bedarf stabiler Sitz",["delts chest"],"floor",
  frames(armBreathA,armBreathB,armBreathC),["Aufrecht stehen und einmal ruhig einfinden","Mit natürlichem Atem die Arme ein Stück öffnen","Arme beim nächsten Ausatmen locker senken"],
  ["Stell dich stabil hin oder sitz bequem. Lass beide Arme hängen und atme zunächst normal weiter.","Öffne beide Arme langsam ein wenig zur Seite, wenn es angenehm ist beim Einatmen. Die Hände müssen nicht auf Schulterhöhe kommen.","Lass beide Arme beim nächsten Ausatmen locker sinken. Press die Luft nicht heraus und unterbrich die Bewegung, wenn dein Atemrhythmus nicht mehr angenehm ist."],
  {facing:"front",farPoses:frames(mirror(armBreathA),mirror(armBreathB),mirror(armBreathC)),source:"breathing"});

arenaGuideVariety.push(calfRoll,quadRoll,hamRoll,gluteRoll,backRoll,footBall,wallBall,neckFront,bicepWall,shin,hipStanding,toeStretch,fingerRelease,upperHug,rib,bellyBreath,pendulum,handMassage,armBreath);
