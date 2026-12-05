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
