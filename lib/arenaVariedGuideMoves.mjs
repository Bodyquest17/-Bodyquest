// Original teaching diagrams. Not real video or target joint angles.
// Eight points: head, shoulder, hip, elbow, hand, knee, heel, toe.
const edit=(pose,changes)=>pose.map((point,index)=>changes[index]??point);
const offset=(pose,dx=10,dy=-3)=>pose.map(([x,y])=>[x+dx,y+dy]);
const frames=(start,change,end=start)=>[start,edit(start,change),end];
const s=[[129,45],[125,74],[120,123],[137,100],[146,124],[123,157],[120,188],[139,194]];
const f=[[130,47],[114,76],[118,126],[108,103],[111,130],[114,156],[108,188],[97,194]];
const seated=[[112,50],[108,79],[107,138],[125,105],[141,129],[151,140],[149,189],[171,194]];
const bench=[[63,129],[80,136],[122,145],[101,117],[120,106],[155,148],[152,188],[170,194]];
const even=[[164,102],[146,115],[103,127],[151,153],[153,192],[101,190],[69,188],[61,194]];
const hang=[[128,66],[124,90],[118,132],[126,58],[127,31],[119,160],[116,188],[132,194]];
const chair=["M89 196v-56h68v56M89 140V94"];
const mat=["M58 195h149"];
const nasm="https://www.nasm.org/resource-center/exercise-library";
const hip="https://www.acefitness.org/resources/everyone/exercise-library/270/quadruped-bent-knee-hip-extensions/";
const lateral="https://www.acefitness.org/resources/pros/expert-articles/6936/6-glute-medius-exercises-for-strength-amp-stability/?topicScope=recovery";
const walk="https://onwf.org/en/guide/How-do-you-walk-properly-with-NW-poles-What-are-the-most-common-mistakes-in-Nordic-walking-technique";
const agility="https://www.acefitness.org/continuing-education/certified/november-2026/9223/agility-for-life-and-sport-an-ace-ift-model-workout/";
const pull="https://www.nasm.org/resource-center/blog/training/chin-ups-vs-pull-ups-the-difference-the-benefits-muscles-worked";
const entries=[];
function add(slug,name,category,muscle,equipment,anatomy,poses,labels,cues,source,drawing={}){
  entries.push({
    exercise:{slug,name,category,muscle,equipment,instructions:cues.slice(0,2).join(" "),cue:cues[2],source},
    anatomy:{primary:anatomy[0].split(" "),secondary:anatomy[1].split(" ").filter(Boolean),
      kind:category==="Cardio"?"movement":category==="Gym"||category==="Zuhause"?"training":"mobility"},
    clip:{title:name,scene:"floor",poses,farPoses:poses.map(p=>offset(p)),labels,cues,prop:null,facing:"right",supportPose:null,...drawing},
  });
}

const narrow=edit(bench,{3:[89,148],4:[94,122]});
add("gym-close-grip-bench-press","Bankdrücken mit engem Griff","Gym","Trizeps und Brust","Langhantel, Bank, Rack mit Sicherungsarmen",["triceps chest","delts"],
  frames(narrow,{3:[90,108],4:[92,78]}),["Stange sicher übernehmen","Gerade nach oben drücken","Kontrolliert zurückführen"],
  ["Stell die Füße fest auf den Boden. Greif etwa schulterbreit, nicht so eng wie möglich. Sichere die Bank im Rack, bevor du beginnst.",
   "Führe die Stange zu deinem unteren Brustkorb und drück sie wieder nach oben. Halte die Unterarme möglichst unter der Stange.",
   "Keine Wiederholung erzwingen. Nutze richtig eingestellte Sicherungsarme oder eine erfahrene Sicherungsperson."],nasm,
  {equipmentPaths:["M46 147h110m-88 0v48m72-48v48"],barbell:"side",facing:"up"});
const barCurl=edit(s,{3:[132,101],4:[145,132]});
const curlFrames=frames(barCurl,{3:[132,96],4:[145,69]});
add("gym-standing-barbell-curl","Bizepscurl mit der Langhantel","Gym","Bizeps und Unterarme","Leichte Langhantel",["biceps","forearms"],
  curlFrames,["Stange im Untergriff halten","Unterarme zur Schulter bewegen","Langsam wieder absenken"],
  ["Steh hüftbreit und halte die Stange vor den Oberschenkeln, Handflächen zeigen nach vorn. Lass die Ellenbogen dicht am Körper.",
   "Beuge die Ellenbogen, ohne den Oberkörper nach hinten zu lehnen. Senke die Stange langsam, bis die Arme wieder fast lang sind.",
   "Wenn du Schwung aus Hüfte oder Schultern brauchst, nimm weniger Gewicht."],nasm,
  {barbell:"side"});
const frontRack=edit(s,{3:[158,92],4:[140,76]});
const squatFrames=frames(frontRack,{0:[130,66],1:[124,96],2:[109,149],3:[160,110],4:[140,93],5:[149,154]});
add("gym-two-kettlebell-front-squat","Frontkniebeuge mit zwei Kettlebells","Gym","Vordere Oberschenkel und Gesäß","Zwei leichte Kettlebells",["quads glutes","core adductors"],
  squatFrames,["Kugelhanteln vor den Schultern halten","Ruhig in die Kniebeuge gehen","Über den ganzen Fuß aufstehen"],
  ["Stell dich stabil hin und halte je eine Kettlebell an der Schulter. Die Kugeln liegen ruhig am Unterarm; die Handgelenke bleiben gerade.",
   "Beug Knie und Hüfte, während die Fersen am Boden bleiben. Nur so tief, wie du die Ausgangshaltung sauber wieder erreichst.",
   "Wenn die Rack-Position noch unsicher ist, übe zuerst die leichtere Kniebeuge mit nur einem Gewicht."],nasm,
  {prop:"kettlebell",twoKettlebells:true});
const lateralSet=edit(f,{5:[109,159],6:[105,189],7:[95,194]});
const lateralStep=edit(lateralSet,{0:[117,56],1:[100,83],2:[105,131],5:[83,157],6:[72,185],7:[60,193]});
add("home-lateral-mini-band-walk","Seitwärtsgehen mit Miniband","Zuhause","Seitliche Hüfte und Gesäß","Miniband oberhalb der Knie",["abductors glutes","quads core"],
  [lateralSet,lateralStep,offset(lateralSet,-14,0)],["Band über die Knie setzen","Kleinen Seitwärtsschritt machen","Zweiten Fuß kontrolliert nachsetzen"],
  ["Setz das Miniband oberhalb der Knie an. Geh leicht in die Knie, beide Fußspitzen zeigen ungefähr nach vorn.",
   "Mach einen kleinen Schritt zur Seite und setz mit dem anderen Fuß nach, ohne die Füße zusammenzuschieben. Wechsle die Richtung.",
   "Bleib stabil statt tief. Bei ruckenden Bewegungen oder stark nach innen wandernden Knien ein leichteres Band nutzen."],lateral,
  {facing:"front",dynamicLine:"knees-between",farPoses:[offset(lateralSet,24),edit(offset(lateralSet,24),{0:[117,56],1:[136,83],2:[126,131]}),offset(lateralSet,10,0)]});
add("home-bent-knee-hip-extension","Bein nach hinten heben im Vierfüßler","Zuhause","Gesäß und Rumpf","Matte",["glutes","hamstrings core"],
  frames(even,{5:[71,120],6:[61,85],7:[44,90]}),["Hände und Knie unter dem Körper","Gebeugtes Bein nach hinten führen","Knie ruhig wieder aufsetzen"],
  ["Setz die Hände unter die Schultern und die Knie unter die Hüften. Der Blick geht zur Matte.",
   "Heb ein gebeugtes Bein nach hinten, bis du das Gesäß arbeiten spürst. Senke das Knie ruhig zurück und wechsle die Seite.",
   "Becken bleibt waagerecht. Höher ist nicht besser, wenn der untere Rücken dabei ausweicht."],hip,
  {equipmentPaths:mat,farPoses:[offset(even),offset(even),offset(even)]});
const rowStart=edit(s,{3:[151,97],4:[174,95],5:[131,156]});
const bandrow=frames(rowStart,{3:[101,105],4:[135,94]});
add("home-standing-resistance-band-row","Rudern mit Trainingsband im Stand","Zuhause","Oberer Rücken und Bizeps","Trainingsband und dafür zugelassener fester Anker",["upperback lats","biceps forearms"],
  bandrow,["Band sicher auf Brusthöhe befestigen","Ellenbogen dicht zurückziehen","Arme gebremst wieder vorführen"],
  ["Befestige das Band nur mit geeignetem Anker auf Brusthöhe. Stell dich im kleinen Schrittstand davor, Handgelenke bleiben gerade.",
   "Zieh die Ellenbogen Richtung Rippen und führe die Hände langsam zurück. Brustkorb und Becken zeigen weiter gerade zum Anker.",
   "Prüfe Band und Befestigung vorher auf Schäden und festen Sitz. Nie loslassen, solange das Band unter Spannung steht."],nasm,
  {equipmentPaths:["M221 196V57"],cableAnchors:[[221,95]]});
add("calisthenics-underhand-chin-up","Klimmzug im Untergriff","Zuhause","Rücken und Bizeps","Feste Klimmzugstange mit sicherem Aufstieg",["lats biceps","upperback forearms"],
  frames(hang,{0:[130,24],1:[123,58],2:[120,109],3:[143,76],5:[120,142],6:[113,175],7:[129,182]}),["Schulterbreit im Untergriff greifen","Ohne Schwung nach oben ziehen","Langsam absenken"],
  ["Nimm einen sicheren Aufstieg zur Stange und greif etwa schulterbreit, Handflächen zeigen zu dir. Halte die Beine ruhig.",
   "Zieh deine Ellenbogen nach unten, bis dein Kinn ungefähr auf Stangenhöhe ist. Senke dich ohne Schwung wieder ab.",
   "Nicht mit dem Kinn nach vorn greifen oder aus dem Hang abspringen. Wenn der Untergriff Handgelenk oder Ellenbogen stört, brich ab."],pull,
  {equipmentPaths:["M79 196V31h111v165"],farPoses:[offset(hang),offset(edit(hang,{0:[130,30],1:[123,58],2:[120,109],3:[143,76],5:[120,142],6:[113,175],7:[129,182]})),offset(hang)]});
const plank=[[170,94],[151,105],[109,135],[152,144],[151,192],[77,159],[48,183],[52,194]];
const sides=frames(plank,{0:[171,105],1:[148,122],2:[109,145],3:[129,149],4:[140,192]});
add("calisthenics-offset-pushup","Liegestütz mit versetzter Handstellung","Zuhause","Brust und Trizeps","Fester, rutschfester Boden",["chest triceps","delts core"],
  sides,["Eine Hand etwas weiter vorn aufsetzen","Brustkorb mit ruhigem Becken absenken","Hochdrücken und Seiten wechseln"],
  ["Stell beide Hände sicher auf, eine etwas weiter vorn als die andere. Spannung vom Brustkorb bis zu den Füßen halten.",
   "Beuge die Ellenbogen und senke den Brustkorb nur so weit, wie der Rumpf gerade bleibt. Drück dich kontrolliert hoch.",
   "Kein großer Handversatz. Bei fehlender Kontrolle erst normale Liegestütze oder eine stabile Erhöhung nutzen."],nasm,
  {equipmentPaths:mat,farPoses:sides.map(p=>edit(offset(p),{4:[170,190],6:[58,186],7:[61,194]}))});
const wr=edit(seated,{3:[131,116],4:[160,115]});
add("mobility-side-to-side-wrist","Handgelenk seitlich bewegen","Mobilität","Unterarme und Handgelenke","Stuhl und Tisch",["forearms","hands"],
  [wr,edit(wr,{4:[166,105]}),edit(wr,{4:[164,125]})],["Unterarm ruhig ablegen","Zur Daumenseite bewegen","Zur Kleinfingerseite bewegen"],
  ["Leg den Unterarm flach auf einen Tisch. Die Hand liegt locker, Finger schauen in Verlängerung des Unterarms.",
   "Bewege die Hand sanft in Richtung Daumen und anschließend in Richtung kleiner Finger, ohne den Unterarm mitzudrehen.",
   "Das ist keine Beuge- oder Streckbewegung. Nicht mit der anderen Hand nachdrücken."],"https://www.cuh.nhs.uk/patient-information/wrist-range-of-movement-exercises/",
  {equipmentPaths:[...chair,"M129 124h83m-10 0v70"]});
const wall=edit(s,{3:[155,100],4:[179,75]});
add("mobility-forearm-wall-slide","Unterarme an der Wand hochschieben","Mobilität","Schultern und Schulterblätter","Feste Wand",["serratus delts","upperback"],
  frames(wall,{3:[166,82],4:[181,52]}),["Unterarme leicht anlegen","Ein Stück nach oben schieben","Schultern lösen und absenken"],
  ["Stell dich nah an eine feste Wand und leg beide Unterarme bequem an. Nimm einen stabilen, kleinen Schrittstand.",
   "Gleite langsam nach oben, solange die Bewegung ruhig bleibt. Führ die Arme ebenso langsam in die Startposition.",
   "Nicht gegen Schmerzen arbeiten und nicht ins Hohlkreuz ausweichen. Ein kurzer Bewegungsweg genügt."],"https://msk-bexley.nhs.uk/conditions/shoulder-pain/sub-acromial-shoulder-pain",
  {equipmentPaths:["M186 43v154"]});
const stalk=edit(s,{3:[143,89],4:[158,104],5:[143,156],6:[163,186],7:[177,190]});
const nordic=[stalk,edit(stalk,{3:[115,97],4:[101,110],5:[108,155],6:[92,189],7:[107,192]}),offset(stalk,10,0)];
add("cardio-nordic-walking","Nordic Walking mit Stöcken","Cardio","Beine, Arme und Rücken","Passende Nordic-Walking-Stöcke und ebene Strecke",["quads calves upperback","glutes delts triceps"],
  nordic,["Ruhig ins Gehen kommen","Gegenarm und Bein zusammenführen","Stock schräg nach hinten abdrücken"],
  ["Suche für den Einstieg einen ebenen, griffigen Weg. Lass Arme und Beine zunächst in deinem normalen Geh-Rhythmus arbeiten.",
   "Setz den Stock in einem natürlichen, wechselseitigen Rhythmus auf: Gegenarm und Bein arbeiten zusammen. Drück den Stock sanft nach hinten ab.",
   "Setz die Spitze nicht weit vor dir auf. Fang langsam an und lass genügend Platz zu anderen Menschen."],walk,
  {walkingPoles:true,farPoses:[offset(nordic[1],5),offset(nordic[0],5),offset(nordic[1],12)]});
const arc=[edit(f,{4:[125,102],6:[124,184]}),edit(f,{0:[150,50],1:[139,79],2:[137,125],4:[151,99],5:[152,159],6:[169,186],7:[184,193]}),edit(f,{0:[114,48],1:[103,76],2:[107,126],4:[123,109],5:[103,162],6:[92,190],7:[80,194]})];
add("cardio-figure-eight-walk","Achter um zwei Markierungen gehen","Cardio","Beine und Richtungswechsel","Zwei flache Markierungen und freie, rutschfeste Fläche",["quads calves glutes","abductors core"],
  arc,["Zwischen den Markierungen beginnen","Im weiten Bogen um die erste gehen","Kreuzen, dann um die zweite gehen"],
  ["Lege zwei flache Markierungen mit genügend Abstand aus. Beginne dazwischen und nimm den Blick in Laufrichtung.",
   "Geh in einem weiten Bogen um eine Markierung, kreuze die Mitte und geh andersherum um die zweite. Finde einen ruhigen Rhythmus.",
   "Bei der Gehvariante nicht sprinten oder abrupt drehen. Nimm weitere Bögen, wenn sich der Schritt unsicher anfühlt."],agility,
  {equipmentPaths:["M63 190q12-8 24 0q-12 8-24 0zM183 190q12-8 24 0q-12 8-24 0z"]});
const calf=edit(seated,{3:[133,115],4:[150,126],5:[156,161],6:[191,185],7:[196,167]});
const calfFrames=frames(calf,{3:[137,117],4:[151,137],7:[192,163]});
add("recovery-seated-calf-stretch-strap","Wade mit Gurt im Sitzen sanft dehnen","Regeneration","Wade","Stabiler Stuhl und nicht elastischer Gurt",["calves",""],
  calfFrames,["Bein nach vorn stellen","Gurt am Vorfuß sanft anziehen","Zug lösen und Seite wechseln"],
  ["Setz dich auf einen stabilen Stuhl. Stell eine Ferse vor dir auf und leg einen festen, nicht elastischen Gurt um den Vorfuß.",
   "Nimm das Gurtende in jede Hand und zieh vorsichtig, bis ein leichter Zug in der Wade spürbar ist. Atme weiter.",
   "Nicht federn oder den Fuß mit Kraft zu dir ziehen. Bei Schmerzen den Zug sofort lösen."],nasm,
  {equipmentPaths:chair,dynamicLine:"shoes-to-hands"});
const toe=edit(seated,{3:[116,110],4:[132,131],7:[183,194]});
add("recovery-seated-towel-toe-curl","Handtuch mit den Zehen sanft raffen","Regeneration","Fuß und Zehen","Stabiler Stuhl und kleines Handtuch",["feet",""],
  frames(toe,{7:[169,191]}),["Handtuch vor den Fuß legen","Mit den Zehen etwas Stoff greifen","Zehen lösen und entspannt ablegen"],
  ["Setz dich auf einen stabilen Stuhl. Leg ein Handtuch flach vor dich und setze einen Fuß mit der Ferse am Boden darauf.",
   "Greif mit den Zehen etwas Stoff und zieh ihn ein kleines Stück zu dir. Lass die Zehen danach ganz locker.",
   "Nur sanft bewegen, nicht festkrallen. Bei einem Krampf den Fuß locker abstellen und eine Pause machen."],"https://www.leedsth.nhs.uk/wp-content/uploads/2024/02/Great-Toe-Phase-2-Exercises.pdf",
  {equipmentPaths:[...chair,"M145 196h51"]});
add("recovery-neck-gentle-diagonal-gaze","Nacken diagonal entspannen im Sitz","Regeneration","Seitlicher Nacken","Stabiler Stuhl",["neck",""],
  [edit(seated,{0:[111,49],4:[139,136]}),edit(seated,{0:[106,58],4:[139,136]}),edit(seated,{0:[112,51],4:[139,136]})],["Gerade hinsetzen","Locker diagonal nach unten blicken","Blick wieder zur Mitte führen"],
  ["Setz dich ruhig auf den Stuhl, Füße auf dem Boden und Hände im Schoß. Lass die Schultern bewusst locker.",
   "Dreh das Gesicht ein kleines Stück zur Seite und lass den Blick danach diagonal nach unten wandern. Komm langsam zurück.",
   "Nur eine kleine Bewegung machen und den Kopf nicht mit der Hand ziehen. Bei Schwindel oder Schmerzen sofort aufhören."],"https://www.cuh.nhs.uk/patient-information/neck-exercises-and-advice/",
  {equipmentPaths:chair});

export const arenaVariedGuideMoves=Object.freeze(entries);
