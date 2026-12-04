import { getArenaGymTechnique } from "./arenaGymTechnique.mjs";

// Flat, original technique diagrams. Joint order: head, shoulder, hip, elbow,
// hand, knee, heel, toe. Numbers are SVG design units, not prescribed angles.
const change = (pose, updates) => pose.map((p, index) => updates[index] ?? p);
const arm = (pose, elbow, hand) => change(pose,{3:elbow,4:hand});
const foot = (pose, knee, heel, toe) => change(pose,{5:knee,6:heel,7:toe});
const reflect = pose => pose.map(([x,y])=>[260-x,y]);

function clip(slug,title,start,end,labels,rig={}) {
  const technique = getArenaGymTechnique(slug);
  if (!technique) throw new Error("Missing Gym technique cue: "+slug);
  return {
    title, scene:"floor", poses:[start,end,start], labels, cues:technique.steps,
    facing:"right", prop:null, supportPose:null, ...rig,
  };
}

function front(slug,title,start,end,labels,rig={}) {
  return clip(slug,title,start,end,labels,{
    facing:"front",farPoses:[reflect(start),reflect(end),reflect(start)],...rig,
  });
}

const standing=[[129,45],[117,72],[120,122],[120,102],[124,130],[123,155],[121,190],[143,194]];
const standingFront=[[130,46],[145,74],[138,122],[149,102],[149,128],[146,155],[147,188],[157,194]];
const seated=[[107,61],[105,86],[105,140],[122,108],[139,103],[145,143],[139,189],[163,194]];
const seatedFront=[[130,52],[145,78],[139,133],[155,100],[155,117],[153,151],[154,188],[167,194]];
const highTower = ["M225 193V31h-13m13 38h-13m13 41h-13m13 43h-13","M211 193h30"];
const lowTower = ["M226 193V101m0 65h-15m15 17h-15","M211 193h31"];
const leftTower = ["M54 193V70m0 25h13m-13 70h13","M42 193h26"];
const tallCables = ["M44 193V59h15m-15 33h11","M216 193V59h-15m15 33h-11","M35 193h21m149 0h22"];
const smallSeat = ["M91 174v-31h39m-29 1v49m29-49v49","M85 193h61"];
const frontSeat = ["M101 193v-59h58v59","M107 132v-54q0-9 10-9h26q10 0 10 9v54"];
const highSeat = ["M85 89v59h45m-26 0v45m25-45v45","M79 193h61"];

const pressStart=arm(seated,[99,111],[138,100]);
const pressEnd=arm(seated,[137,97],[174,94]);
const bench=[[63,129],[88,139],[135,143],[103,151],[111,123],[158,158],[177,189],[194,194]];
const benchTop=arm(bench,[93,107],[94,76]);
const incline=[[69,71],[86,96],[128,142],[110,119],[111,88],[154,158],[162,190],[182,194]];
const inclineTop=arm(incline,[104,72],[119,45]);
const openPec=arm(seatedFront,[177,84],[181,55]);
const closePec=arm(seatedFront,[153,89],[141,67]);
const flyOpen=arm(standingFront,[180,84],[212,91]);
const flyClosed=arm(standingFront,[163,101],[137,112]);
const latOpen=arm(seatedFront,[158,58],[171,34]);
const latLow=arm(seatedFront,[158,112],[169,86]);
const rowSeat=change(seated,{1:[107,92],2:[110,142],5:[155,151],6:[181,170],7:[193,167]});
const inclineRow=[[158,72],[144,98],[110,143],[152,125],[154,154],[113,160],[107,190],[128,194]];
const oneRow=[[160,87],[145,109],[97,128],[146,136],[147,169],[91,157],[77,190],[97,194]];
const oneRowFar=change(oneRow,{1:[148,106],2:[100,128],3:[168,121],4:[193,125],5:[110,155],6:[105,191],7:[124,194]});
const faceStart=arm(standing,[146,70],[172,57]);
const faceEnd=arm(standing,[132,84],[145,53]);
const overheadMachineStart=arm(seatedFront,[178,93],[178,61]);
const overheadMachineEnd=arm(seatedFront,[173,55],[169,27]);
const overheadDumbbellStart=arm(seatedFront,[174,88],[175,58]);
const overheadDumbbellEnd=arm(seatedFront,[160,52],[154,23]);
const sideRaiseLow=arm(standingFront,[153,103],[157,134]);
const sideRaiseHigh=arm(standingFront,[174,84],[204,88]);
const flyRearFront=arm(seatedFront,[154,95],[139,99]);
const flyRearWide=arm(seatedFront,[176,84],[204,89]);

const downCableCurlStart=arm(standing,[123,101],[139,130]);
const downCableCurlEnd=arm(standing,[123,101],[143,74]);
const downCableTricepsStart=arm(standing,[127,105],[153,82]);
const downCableTricepsEnd=arm(standing,[127,105],[144,136]);
const triOverheadBase=change(seated,{0:[117,62],1:[111,91],2:[110,141],5:[142,145],6:[139,190],7:[160,194]});
const triOverheadLow=arm(triOverheadBase,[130,43],[104,61]);
const triOverheadHigh=arm(triOverheadBase,[130,43],[137,16]);

const legPressBase=[[89,94],[103,116],[125,159],[109,144],[126,156],[157,124],[177,145],[187,133]];
const legPressEnd=foot(legPressBase,[163,139],[204,118],[213,105]);
const legPressStart=change(legPressBase,{5:[160,125],6:[176,146],7:[186,133]});
const legSeat=[[111,59],[108,86],[108,139],[126,108],[120,139],[146,141],[149,189],[173,193]];
const legExtension=foot(legSeat,[146,141],[188,147],[202,135]);
const legCurlSeatedStart=foot(legSeat,[146,141],[183,155],[199,149]);
const legCurlSeatedEnd=foot(legSeat,[146,141],[124,178],[146,189]);
const legCurlProne=[[195,112],[172,125],[127,129],[175,155],[193,148],[93,134],[55,138],[48,125]];
const legCurlProneEnd=foot(legCurlProne,[93,134],[114,99],[121,112]);

const backSquatStart=arm(standing,[153,88],[138,69]);
const backSquatBottom=[[145,69],[135,95],[108,135],[155,107],[140,89],[149,151],[121,190],[143,194]];
const thrustBase=[[78,131],[96,144],[130,174],[113,155],[130,160],[164,146],[183,190],[203,194]];
const thrustTop=[[79,134],[97,144],[130,142],[111,153],[128,145],[161,140],[183,190],[203,194]];
const calfStand=[[125,58],[121,88],[120,130],[146,99],[153,76],[123,161],[119,179],[144,185]];
const calfLift=[[131,46],[126,76],[126,119],[152,89],[153,76],[131,151],[131,164],[144,185]];
const kneelCrunch=[[150,73],[137,100],[117,149],[153,98],[149,77],[144,185],[99,193],[83,194]];
const kneelCrunchEnd=[[171,108],[151,118],[117,149],[166,129],[170,108],[144,185],[99,193],[83,194]];
const pallofStart=arm(standingFront,[155,104],[138,96]);
const pallofEnd=arm(standingFront,[171,108],[187,101]);
const pallofFarStart=arm(reflect(standingFront),[109,103],[136,96]);
const pallofFarEnd=arm(reflect(standingFront),[139,105],[186,101]);

const neutralLatOpen=arm(seatedFront,[153,61],[153,34]);
const neutralLatLow=arm(seatedFront,[149,115],[148,89]);
const singleCableRowStart=arm(standing,[153,102],[182,109]);
const singleCableRowEnd=arm(standing,[105,116],[135,116]);
const singleCableRowFar=change(standing,{1:[113,72],3:[108,102],4:[109,127],5:[112,158],6:[103,191],7:[126,194]});
const cableSideLow=arm(standingFront,[153,102],[149,132]);
const cableSideHigh=arm(standingFront,[175,83],[203,85]);
const cableSideFar=arm(reflect(standingFront),[106,100],[107,128]);
const cableHammerStart=arm(standingFront,[150,101],[148,132]);
const cableHammerTop=arm(standingFront,[150,101],[142,73]);
const abductionStart=foot(seatedFront,[151,151],[151,182],[162,190]);
const abductionEnd=foot(seatedFront,[180,149],[180,177],[193,184]);
const highRowStart=arm(standingFront,[156,91],[143,100]);
const highRowEnd=arm(standingFront,[182,92],[160,78]);
const machineArmBase=arm(seated,[138,113],[163,133]);
const machineBicepsTop=arm(seated,[138,113],[153,86]);
const machineTriStart=arm(seated,[133,103],[151,81]);
const machineTriEnd=arm(seated,[133,103],[155,129]);
const machineRowBase=change(seated,{0:[110,61],1:[110,91],2:[106,139],5:[151,146],6:[148,189],7:[170,194]});

// The existing registry owns the five Gym clips on its baseline. These 35
// records fill only missing workout and library slugs.
export const remainingGymTechniqueClips = Object.freeze({
  "gym-01":clip("gym-01","Brustpresse",pressStart,pressEnd,
    ["Sitz und Griffe einstellen","Griffe vor die Brust drücken","Griffe kontrolliert zurückführen"],
    {equipmentPaths:[...highSeat,"M210 193V74h-23l-35 22","M210 145h-39l-15-13"]}),
  "gym-02":clip("gym-02","Bankdrücken Langhantel",bench,benchTop,
    ["Auf der Bank stabil liegen","Stange über die Schultern drücken","Zur unteren Brust senken"],
    {facing:"up",barbell:"side",equipmentPaths:["M49 147h102m-92 0v46m81-46v46","M76 191V62h12m-12 37h15m-15 30h18","M49 193h111"]}),
  "gym-03":clip("gym-03","Schrägbankdrücken Kurzhantel",incline,inclineTop,
    ["An die Schrägbank lehnen","Hanteln in kleinem Bogen heben","Neben die obere Brust senken"],
    {prop:"dumbbell",equipmentPaths:["M61 78l60 70h31m-30 0v45m-40-91v91","M76 193h84"]}),
  "gym-04":front("gym-04","Butterfly-Maschine",openPec,closePec,
    ["Geöffnete Arme am Gerät","Griffe vor der Brust zusammenführen","Oberarme im Bogen öffnen"],
    {betweenPoses:[arm(seatedFront,[171,86],[162,59]),arm(seatedFront,[171,86],[162,59])],
      farBetweenPoses:[reflect(arm(seatedFront,[171,86],[162,59])),reflect(arm(seatedFront,[171,86],[162,59]))],
      equipmentPaths:[...frontSeat,"M63 193V64h17l17 15m5 101H63m134 13V64h-17l-17 15m-5 101h39"]}),
  "gym-05":front("gym-05","Kabel-Flys",flyOpen,flyClosed,
    ["Zwischen beide Kabel stellen","Griffe im Bogen zusammenbringen","Arme wieder seitlich öffnen"],
    {cableAnchors:[[210,92],[50,92]],equipmentPaths:tallCables,
      betweenPoses:[arm(standingFront,[175,93],[182,109]),arm(standingFront,[175,93],[182,109])],
      farBetweenPoses:[reflect(arm(standingFront,[175,93],[182,109])),reflect(arm(standingFront,[175,93],[182,109]))]}),
  "gym-06":front("gym-06","Latzug",latOpen,latLow,
    ["Stange über dem Kopf greifen","Stange vor die obere Brust ziehen","Arme nach oben lang werden lassen"],
    {cableBar:true,equipmentPaths:[...frontSeat,"M91 193V21h78v172","M98 134h64"]}),
  "gym-07":clip("gym-07","Rudern sitzend am Kabel",arm(rowSeat,[135,111],[164,120]),arm(rowSeat,[89,106],[124,119]),
    ["Sitz und Fußplatten nutzen","Griff zu den unteren Rippen ziehen","Arme kontrolliert vorführen"],
    {cableAnchors:[[210,131]],equipmentPaths:["M77 193h157m-148-7v-43h47v43","M174 193l15-29 12 3m9 26v-91h14v91"]}),
  "gym-08":clip("gym-08","Rudern brustgestützt",inclineRow,arm(inclineRow,[126,109],[148,132]),
    ["Brust am geneigten Polster","Ellbogen hinter den Rumpf ziehen","Gewichte unter die Schultern senken"],
    {prop:"dumbbell",equipmentPaths:["M95 149l58-49m-32 31v62m-24 0h52","M147 105l14 5"]}),
  "gym-09":clip("gym-09","Einarmiges Kurzhantelrudern",oneRow,arm(oneRow,[119,105],[129,136]),
    ["Eine Hand auf der Bank abstützen","Hantel zur hinteren Hosentasche ziehen","Arm unter die freie Schulter senken"],
    {prop:"dumbbell",farPoses:[oneRowFar,oneRowFar,oneRowFar],equipmentPaths:["M167 130h64m-56 0v63m49-63v63","M166 193h66"]}),
  "gym-10":clip("gym-10","Face Pulls",faceStart,faceEnd,
    ["Seil auf Augenhöhe ansetzen","Seilenden zu den Schläfen ziehen","Arme vor dem Körper strecken"],
    {cableAnchors:[[212,55]],equipmentPaths:highTower}),
  "gym-11":front("gym-11","Schulterpresse Maschine",overheadMachineStart,overheadMachineEnd,
    ["Griffe neben den Schultern ansetzen","Maschinengriffe nach oben drücken","Unterarme wieder senken"],
    {equipmentPaths:[...frontSeat,"M70 193V50h28m92 143V50h-28M70 99h29m91 0h-29","M73 151h104"]}),
  "gym-12":front("gym-12","Schulterdrücken Kurzhantel",overheadDumbbellStart,overheadDumbbellEnd,
    ["Hanteln neben die Schultern","Hanteln über dem Kopf annähern","Ellbogen vor dem Rumpf zurückführen"],
    {prop:"dumbbell",equipmentPaths:frontSeat}),
  "gym-13":front("gym-13","Seitheben Kurzhantel",sideRaiseLow,sideRaiseHigh,
    ["Hanteln neben die Hüften nehmen","Arme in seitlichem Bogen heben","Hanteln neben die Oberschenkel senken"],
    {prop:"dumbbell",betweenPoses:[arm(standingFront,[162,94],[184,112]),arm(standingFront,[162,94],[184,112])],
      farBetweenPoses:[reflect(arm(standingFront,[162,94],[184,112])),reflect(arm(standingFront,[162,94],[184,112]))]}),
  "gym-14":front("gym-14","Reverse Butterfly",flyRearFront,flyRearWide,
    ["Vor den Griffen an das Brustpolster","Arme in einem Bogen öffnen","Maschinengriffe nach vorn führen"],
    {equipmentPaths:[...frontSeat,"M73 193V67h30l20 15m64 111V67h-30l-20 15","M100 121h60"]}),
  "gym-17":clip("gym-17","Bizepscurls am Kabel",downCableCurlStart,downCableCurlEnd,
    ["Tiefen Kabelzug von unten greifen","Griff durch Ellbogenbeugung heben","Griff zu den Oberschenkeln senken"],
    {cableAnchors:[[211,178]],equipmentPaths:lowTower,
      betweenPoses:[arm(standing,[122,102],[155,102]),arm(standing,[122,102],[155,102])]}),
  "gym-18":clip("gym-18","Trizepsdrücken am Kabel",downCableTricepsStart,downCableTricepsEnd,
    ["Griff am hohen Kabel ansetzen","Ellbogen strecken und Griff abwärts drücken","Unterarme wieder anheben"],
    {cableAnchors:[[213,52]],equipmentPaths:highTower,
      betweenPoses:[arm(standing,[127,105],[160,107]),arm(standing,[127,105],[160,107])]}),
  "gym-19":clip("gym-19","Trizepsstrecken über Kopf",triOverheadHigh,triOverheadLow,
    ["Leichte Hantel über dem Kopf halten","Ellbogen beugen und Hantel senken","Ellbogen über Kopf wieder strecken"],
    {prop:"dumbbell",equipmentPaths:smallSeat,betweenPoses:[arm(triOverheadBase,[130,43],[102,42]),arm(triOverheadBase,[130,43],[102,42])]}),
  "gym-20":clip("gym-20","Beinpresse",legPressStart,legPressEnd,
    ["Füße auf den Schlitten stellen","Plattform über den ganzen Fuß wegdrücken","Schlitten mit gebeugten Knien zurückführen"],
    {footPlate:true,equipmentPaths:["M74 107l36 57h35m-47 4v25m44-27v27","M147 188l83-72m-69 83l76-73","M83 193h57"]}),
  "gym-21":clip("gym-21","Beinstrecker",legSeat,legExtension,
    ["Knie an der Drehachse ausrichten","Knie gegen die Rolle strecken","Rolle mit Unterschenkeln absenken"],
    {ankleRoller:true,equipmentPaths:[...smallSeat,"M146 142h12m-12 0l-10 38h-20"],
      betweenPoses:[foot(legSeat,[146,141],[181,174],[199,171]),foot(legSeat,[146,141],[181,174],[199,171])]}),
  "gym-22":clip("gym-22","Beinbeuger sitzend",legCurlSeatedStart,legCurlSeatedEnd,
    ["Oberschenkel am oberen Polster fixieren","Fersen unter den Sitz ziehen","Knie langsam wieder strecken"],
    {ankleRoller:true,equipmentPaths:[...smallSeat,"M123 130h33m-8 1v58m-4-48h18"],
      betweenPoses:[foot(legSeat,[146,141],[161,180],[181,181]),foot(legSeat,[146,141],[161,180],[181,181])]}),
  "gym-23":clip("gym-23","Beinbeuger liegend",legCurlProne,legCurlProneEnd,
    ["Bäuchlings an der Drehachse ausrichten","Fersen Richtung Gesäß führen","Beine hinter dem Polster verlängern"],
    {ankleRoller:true,equipmentPaths:["M96 143l33-6h69m-97 7v49m85-56v56","M76 193h128m-108-49H83"],
      betweenPoses:[foot(legCurlProne,[93,134],[71,103],[58,110]),foot(legCurlProne,[93,134],[71,103],[58,110])]}),
  "gym-25":clip("gym-25","Kniebeuge Langhantel",backSquatStart,backSquatBottom,
    ["Langhantel auf den oberen Rücken legen","Hüfte und Knie gemeinsam beugen","Mit festem Stand aufrichten"],
    {barbell:"side",equipmentPaths:["M66 193V39h20m-20 43h18m-18 25h22m-22 24h24","M193 193V39h-17m17 43h-13m13 25h-17m17 24h-20","M55 193h37m92 0h22"]}),
  "gym-27":clip("gym-27","Hip Thrust Maschine",thrustBase,thrustTop,
    ["Rücken anlehnen und Beckenpolster anlegen","Becken bei festen Füßen heben","Becken langsam absenken"],
    {equipmentPaths:["M69 150h32m-29 0v43m23-43v43","M165 193h53l13-10m-64 10v-9h49","M73 190l41-39 14 2"]}),
  "gym-28":clip("gym-28","Wadenheben Maschine",calfStand,calfLift,
    ["Fußballen auf die Gerätestufe stellen","Fersen über die Fußballen heben","Fersen wieder gleichmäßig absenken"],
    {equipmentPaths:["M168 193V69h-33m33 19h-21m-32 99h65v6m-68-10h48","M162 194h34"]}),
  "gym-29":clip("gym-29","Crunch am Kabel",kneelCrunch,kneelCrunchEnd,
    ["Vor dem hohen Seilzug knien","Rippen Richtung Becken einrollen","Rumpf wieder aufrichten"],
    {cableAnchors:[[214,42]],equipmentPaths:[...highTower,"M72 196h86"]}),
  "gym-30":clip("gym-30","Pallof Press am Kabel",pallofStart,pallofEnd,
    ["Seitlich zum Zug stabil stehen","Griff gerade nach vorn drücken","Griff ohne Rumpfdrehung zurückholen"],
    {facing:"front",farPoses:[pallofFarStart,pallofFarEnd,pallofFarStart],cableAnchors:[[66,95]],equipmentPaths:leftTower}),

  "neutral-pull":front("neutral-pull","Latzug im Neutralgriff",neutralLatOpen,neutralLatLow,
    ["Parallelgriff über dem Kopf fassen","Ellbogen eng nach unten ziehen","Griff kontrolliert nach oben führen"],
    {cableAnchors:[[130,21],[130,21]],equipmentPaths:[...frontSeat,"M118 134h24m-50 59V21h76v172"]}),
  "cable-row-single":clip("cable-row-single","Einarmiges Rudern am Kabel",singleCableRowStart,singleCableRowEnd,
    ["Stand zum tiefen Kabel ausrichten","Einen Ellbogen zur Taille ziehen","Arm ohne Rumpfdrehung vorführen"],
    {farPoses:[singleCableRowFar,singleCableRowFar,singleCableRowFar],cableAnchors:[[211,174]],equipmentPaths:lowTower}),
  "cable-lateral":clip("cable-lateral","Einarmiges Seitheben am Kabel",cableSideLow,cableSideHigh,
    ["Einzelgriff mit äußerer Hand greifen","Einen Arm seitlich gegen den Zug heben","Griff kontrolliert zur Hüfte leiten"],
    {facing:"front",farPoses:[cableSideFar,cableSideFar,cableSideFar],cableAnchors:[[66,165]],equipmentPaths:leftTower,
      betweenPoses:[arm(standingFront,[163,93],[184,109]),arm(standingFront,[163,93],[184,109])]}),
  "cable-hammer":front("cable-hammer","Hammercurls am Seilzug",cableHammerStart,cableHammerTop,
    ["Seilenden mit neutralem Griff halten","Daumen oben halten und Ellbogen beugen","Seil mit unverändertem Griff senken"],
    {cableAnchors:[[130,171],[130,171]],equipmentPaths:["M112 193v-23h36v23","M110 193h40"]}),
  "leg-abduction":front("leg-abduction","Hüftabduktion an der Maschine",abductionStart,abductionEnd,
    ["Äußere Kniepolster einstellen","Knie zur Seite gegen die Polster drücken","Knie ruhig nach innen führen"],
    {equipmentPaths:[...frontSeat,"M70 169l32-21h56l32 21M82 187h96","M75 193v-14m110 14v-14"]}),
  "cable-high-row":front("cable-high-row","Hohes Rudern am Seilzug",highRowStart,highRowEnd,
    ["Seil in Höhe der Schultern ansetzen","Hände vor die Schultern ziehen","Seilenden vor den Brustkorb führen"],
    {cableAnchors:[[130,69],[130,69]],equipmentPaths:["M91 193V28h78v165m-39-165v41","M91 193h78"]}),
  "machine-biceps":clip("machine-biceps","Bizepscurl an der Maschine",machineArmBase,machineBicepsTop,
    ["Oberarme an der gepolsterten Bank ausrichten","Griff mit gebeugten Ellbogen anheben","Griff langsam an der Maschine ablassen"],
    {equipmentPaths:[...smallSeat,"M126 109l25 15m-7-8v76m21-60v61m-30 0h43"],
      betweenPoses:[arm(seated,[138,113],[169,107]),arm(seated,[138,113],[169,107])]}),
  "machine-triceps":clip("machine-triceps","Trizepsstrecken an der Maschine",machineTriStart,machineTriEnd,
    ["Sitz einstellen und Oberarme auflegen","Ellbogen gegen den Hebel strecken","Hebel durch Ellbogenbeugung zurückführen"],
    {equipmentPaths:[...highSeat,"M122 95l25 16m-4-5v85m25-76v77m-29 1h45"],
      betweenPoses:[arm(seated,[133,103],[166,104]),arm(seated,[133,103],[166,104])]}),
  "machine-seated-row":clip("machine-seated-row","Rudern an der Maschine",arm(machineRowBase,[142,103],[173,107]),arm(machineRowBase,[94,104],[126,110]),
    ["Sitz auf erreichbare Griffe einstellen","Griffe eng zum Rumpf ziehen","Arme ohne Rückenschwung wieder vorführen"],
    {equipmentPaths:[...smallSeat,"M179 193V72h28v121m-38-85h-38m19-3v88m19-40h38"]}),
});
