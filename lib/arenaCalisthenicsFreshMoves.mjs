// Original three-phase schematics, not measured joint angles or live videos.
// Joints: head, shoulder, hip, elbow, hand, knee, heel, toe.
const edit=(base,changes)=>base.map((point,index)=>changes[index]??point);
const phases=(base,...changes)=>[base,...changes.map(change=>edit(base,change))];

function move(slug,name,muscle,equipment,anatomy,poses,farPoses,labels,cues,equipmentPaths,source) {
  return {
    exercise:{slug,name,category:"Zuhause",muscle,equipment,instructions:cues.slice(0,2).join(" "),cue:cues[2],source},
    anatomy:{primary:anatomy[0],secondary:anatomy[1],kind:"training"},
    clip:{title:name,scene:"floor",poses,farPoses,labels,cues,prop:null,facing:"right",supportPose:null,equipmentPaths},
  };
}

const dip=[[128,37],[124,66],[120,120],[124,93],[121,118],[115,150],[110,182],[124,187]];
const dipFar=[[138,36],[136,64],[134,120],[139,88],[138,111],[138,151],[137,181],[151,185]];
const hang=[[128,61],[123,85],[117,130],[123,55],[128,32],[114,159],[113,189],[129,195]];
const hangFar=[[140,59],[136,83],[131,128],[139,54],[141,32],[131,159],[132,189],[145,194]];
const tuck=[[132,50],[127,78],[123,126],[125,102],[124,131],[146,154],[145,180],[161,183]];
const tuckFar=[[144,47],[139,75],[136,123],[138,99],[140,127],[159,152],[159,177],[173,180]];
const bars=["M96 118h94M106 118v77m76 -77v77","M103 111h92M113 111v84m72 -84v84"];
const highBar=["M76 196V32h116v164"];

export const arenaCalisthenicsFreshMoves=[
  move("calisthenics-parallel-bar-dip","Kontrollierter Dip am festen Barren","Trizeps, Brust und vordere Schulter","Fest montierte Parallelholme mit sicherem Aufstieg",
    [["triceps","chest"],["delts","core"]],
    phases(dip,{0:[139,58],1:[135,85],2:[124,137],3:[108,106],5:[117,168],6:[107,185],7:[120,191]},
      {0:[130,41],1:[126,70],2:[121,124],3:[123,96]}),
    phases(dipFar,{0:[149,57],1:[146,83],2:[139,133],3:[124,101],5:[140,166],6:[136,184],7:[149,189]},
      {0:[140,40],1:[138,68],2:[135,123],3:[140,91]}),
    ["Stabil stützen","Kontrolliert sinken","Zurück in den Stütz"],
    ["Steig sicher in den Stütz an den festen Holmen. Halte die Arme lang, die Schultern ruhig und verlagere das Gewicht nicht ruckartig.",
     "Beug die Ellbogen nach hinten und senk dich nur so weit, wie du die Schultern stabil und beschwerdefrei hältst. Drück dich dann ohne Schwung wieder hoch.",
     "Bleib beim Fußstütz, wenn der freie Stütz nicht sicher ist. Bei Beschwerden abbrechen, nicht tiefer federn."],
    bars,"https://www.crossfit.com/cf/faq"),
  move("calisthenics-hanging-knee-raise","Knieheben im Hang ohne Schwung","Bauch und Hüftbeuger","Fest montierte Klimmzugstange mit sicherem Aufstieg",
    [["core","hipflexors"],["forearms","lats"]],
    phases(hang,{2:[120,128],5:[156,129],6:[149,158],7:[161,164]},
      {2:[118,129],5:[131,147],6:[121,175],7:[136,180]}),
    phases(hangFar,{2:[134,125],5:[169,126],6:[161,155],7:[176,160]},
      {2:[132,127],5:[146,145],6:[135,173],7:[150,177]}),
    ["Ruhig in den Hang","Gebeugte Knie heben","Langsam zurückführen"],
    ["Greif die fest montierte Stange. Lass die Beine zunächst ruhig hängen und halte den Griff sicher.",
     "Heb beide gebeugten Knie langsam nach vorn, soweit es ohne Schwingen geht. Senk sie kontrolliert wieder unter die Hüften.",
     "Bei nachlassendem Griff absetzen. Als leichtere, bodennahe Alternative eignet sich der Dead Bug."],
    highBar,"https://games.crossfit.com/article/scaling-crossfit-workouts-rings"),
  move("calisthenics-tuck-support","Angehockter Stütz an niedrigen Holmen","Bauch, Hüftbeuger und Trizeps","Niedrige rutschfeste Parallettes und ebener Boden",
    [["core","hipflexors","triceps"],["delts","serratus"]],
    phases(tuck,{0:[133,47],1:[128,75],2:[122,120],3:[126,102],5:[153,128],6:[140,153],7:[154,156]},
      {0:[132,49],1:[127,77],2:[123,124],5:[149,146],6:[145,174],7:[163,179]}),
    phases(tuckFar,{0:[145,44],1:[140,72],2:[135,117],5:[166,125],6:[155,150],7:[169,154]},
      {0:[144,46],1:[139,74],2:[136,122],5:[162,143],6:[159,173],7:[173,177]}),
    ["Füße sicher aufstellen","Knie kurz anziehen","Füße zurück zum Boden"],
    ["Setz dich zwischen die festen niedrigen Holme und stell beide Füße auf. Drück die Hände nach unten, bis du dich über den Holmen stabilisierst.",
     "Zieh die gebeugten Knie an und löse die Füße für einen Augenblick, wenn der Stütz sicher ist. Atme weiter und setz die Füße leise ab.",
     "Wenn beide Füße gleichzeitig zu schwer sind, lass einen Fuß stehen. Nicht auf glatten oder wackelnden Holmen üben."],
    ["M102 131h70m-60 0v58m48 -58v58","M121 127h72m-64 0v62m54 -62v62"],"https://www.crossfit.com/cf/faq"),
];
