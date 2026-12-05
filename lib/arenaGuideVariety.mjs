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
