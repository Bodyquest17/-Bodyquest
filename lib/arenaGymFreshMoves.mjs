const edit = (pose, changes) => pose.map((point, index) => changes[index] ?? point);
const move = (slug, name, muscle, equipment, primary, secondary, poses, labels, cues, drawing = {}) => ({
  exercise: { slug, name, category: "Gym", muscle, equipment, instructions: cues.slice(0, 2).join(" "), cue: cues[2] },
  anatomy: { primary, secondary, kind: "training" },
  clip: { title: name, scene: "floor", poses, labels, cues, facing: "right", prop: null, supportPose: null, ...drawing },
});

const adductorNear = [[130,49],[117,76],[118,126],[109,103],[102,132],[91,154],[83,189],[73,195]];
const adductorFar = [[130,49],[143,76],[142,126],[151,103],[158,132],[169,154],[177,189],[187,195]];
const adduct = (pose, side, shift) => edit(pose, {
  5: [pose[5][0]+side*shift, pose[5][1]],
  6: [pose[6][0]+side*shift, pose[6][1]],
  7: [pose[7][0]+side*shift, pose[7][1]],
});
const adductorPhases = (pose, side) => [pose, adduct(pose,side,18), adduct(pose,side,34)];

const pull = [[105,64],[97,90],[86,137],[128,83],[163,72],[94,163],[89,190],[110,195]];
const hack = [[98,74],[108,98],[124,140],[138,111],[138,87],[164,143],[139,182],[163,180]];
const chop = [[122,64],[111,89],[108,132],[95,119],[69,145],[111,160],[105,190],[119,194]];
const chopFar = [[122,64],[137,86],[135,132],[114,120],[73,145],[151,159],[151,190],[163,193]];
const landmine = [[111,59],[111,85],[111,129],[116,107],[133,91],[135,157],[127,190],[148,195]];
const landmineFar = [[111,59],[106,86],[105,129],[90,116],[102,122],[83,190],[58,191],[54,197]];

export const arenaGymFreshMoves = [
  move("machine-hip-adduction","Hüftadduktion an der Maschine","Innere Oberschenkel","Adduktorenmaschine",
    ["adductors"],["core"],adductorPhases(adductorNear,1),
    ["Beine geöffnet","Knie annähern","Vor der Endposition"],
    ["Stell den Sitz so ein, dass die Polster an den Innenseiten deiner Oberschenkel anliegen. Lehn den Rücken an und starte mit einer angenehmen Öffnung.",
     "Führ die Beine langsam zusammen. Lass sie genauso langsam wieder öffnen und halte das Becken am Sitz.",
     "Leicht beginnen. Die Startöffnung nicht erzwingen und die Gewichte nicht aufeinander fallen lassen."],
    {facing:"front",farPoses:adductorPhases(adductorFar,-1),equipmentPaths:["M100 196v-63h60v63M104 132V88h52v44M73 198h114M100 158H86m74 0h14"]}),
  move("cable-straight-arm-pulldown","Gestrecktes Armziehen am Kabel","Breiter Rücken","Hoher Kabelzug mit Stange",
    ["lats"],["delts","triceps","core"],[pull,edit(pull,{3:[127,108],4:[153,132]}),edit(pull,{3:[108,115],4:[112,148]})],
    ["Arme schräg vorn","Stange abwärts","Stange vor den Oberschenkeln"],
    ["Stell dich zum hohen Kabelzug, tritt etwas zurück und neig den Oberkörper aus der Hüfte leicht nach vorn. Lass die Ellbogen weich.",
     "Zieh die Stange in einem Bogen bis vor die Oberschenkel. Führe sie mit ungefähr gleichem Ellbogenwinkel ruhig zurück.",
     "Halte Rumpf und Rippen ruhig. Zieh weder aus dem Hohlkreuz noch mit Schwung."],
    {equipmentPaths:["M213 194V34h20v160M203 194h39M213 35h-11"],cableAnchors:[[202,35]],cableBar:true}),
  move("hack-squat-sled","Hackenschmidt-Kniebeuge am Schlitten","Vordere Oberschenkel und Gesäß","Hackenschmidt-Maschine",
    ["quads","glutes"],["adductors","core"],[
      edit(hack,{0:[75,39],1:[86,68],2:[112,116],3:[111,79],4:[112,58],5:[131,149]}),
      edit(hack,{0:[85,56],1:[96,82],2:[118,128],3:[123,92],4:[124,70],5:[147,148]}),
      hack,
    ],
    ["Schlitten oben","Kontrolliert absenken","Unterer Umkehrpunkt"],
    ["Stell die Sicherheitsanschläge ein und üb zuerst mit leerem oder leichtem Schlitten. Lehn Rücken und Schultern am Polster an und stell beide Füße ganz auf die Platte.",
     "Beuge Knie und Hüfte, bis du die Position noch stabil hältst. Drück dich dann ohne Schwung wieder hoch.",
     "Lass die Knie in Richtung Fußspitzen laufen. Nur so tief absenken, wie Fersen und Becken stabil bleiben."],
    {equipmentPaths:["M54 55l66 114h46M60 42l70 119M74 196h112M124 188l49 -11v19M55 56v140"]}),
  move("cable-low-high-chop","Diagonaler Kabelzug von unten nach oben","Seitlicher Rumpf","Tiefer Kabelzug mit Einzelgriff",
    ["sides"],["core","glutes","delts"],[
      chop,
      edit(chop,{0:[129,55],1:[118,83],3:[137,104],4:[148,105],5:[116,161]}),
      edit(chop,{0:[146,49],1:[124,81],3:[148,76],4:[177,66],5:[122,158]}),
    ],
    ["Griff an der nahen Hüfte","Diagonal anheben","Griff auf Schulterhöhe"],
    ["Stell dich seitlich zum tiefen Kabelzug. Greif mit beiden Händen und beginne mit leicht gebeugten Knien an der turmnahen Hüfte.",
     "Führ den Griff diagonal zur gegenüberliegenden Schulter. Lass Hüfte und Brustkorb gemeinsam drehen und den hinteren Fuß bei Bedarf mitdrehen.",
     "Wähl wenig Gewicht. Nicht aus dem unteren Rücken reißen und den Griff langsam zurückführen. Dann die Seite wechseln."],
    {facing:"front",farPoses:[chopFar,
      edit(chopFar,{0:[129,55],1:[144,83],3:[151,99],4:[151,104]}),
      edit(chopFar,{0:[146,49],1:[151,79],3:[167,73],4:[179,66]})],
     equipmentPaths:["M36 194V47h17v147M25 194h42M39 175h16"],cableAnchors:[[55,175]]}),
  move("landmine-press-half-kneeling","Einarmiges Landmine-Drücken im Halbkniestand","Vordere Schulter und Trizeps","Landmine-Halterung, leichte Langhantel und Kniepolster",
    ["delts","triceps"],["chest","serratus","core"],[
      landmine,
      edit(landmine,{3:[130,92],4:[143,84]}),
      edit(landmine,{3:[133,77],4:[155,77]}),
    ],
    ["Hantel auf Schulterhöhe","Schräg nach vorn drücken","Arm fast gestreckt"],
    ["Fixier die Hantel in einer Landmine-Halterung. Knie auf der Seite des Arbeitsarms auf einem Polster und stell den anderen Fuß vor dich.",
     "Drück das Hantelende einarmig schräg vorwärts nach oben. Führe es ruhig wieder zur Schulter, ohne dich aufzudrehen.",
     "Halte Rippen und Becken übereinander. Prüfe den sicheren Sitz der Hantel, bevor du belastest."],
    {farPoses:[landmineFar,landmineFar,landmineFar],equipmentPaths:["M74 197h26M198 197h35M213 191v6"],leverPivots:[[213,191]]}),
];

export default arenaGymFreshMoves;
