// BodyQuest supplemental original technique illustrations, no looping or prescribed angles.
// Joint order: head, shoulder, hip, elbow, hand, knee, heel, toe.
// For front illustrations near and far joints are screen-left and screen-right respectively.
const clip = (title,scene,poses,labels,cues,options={})=>({
  title,scene,poses,labels,cues,facing:"right",prop:null,supportPose:null,...options,
});
const loop = (title,scene,start,middle,labels,cues,options={})=>clip(title,scene,[start,middle,start],labels,cues,options);
const legs = (pose, knee, heel, toe)=>[...pose.slice(0,5),knee,heel,toe];
const arms = (pose,shoulder,elbow,hand)=>[pose[0],shoulder,pose[2],elbow,hand,...pose.slice(5)];
const heads = (pose,head)=>[head,...pose.slice(1)];
const p=(head,shoulder,hip,elbow,hand,knee,heel,toe)=>[head,shoulder,hip,elbow,hand,knee,heel,toe];
const frontChair = ["M97 202v-57h66v57M97 146h66M96 143V96h68v48"];
const seat = p([130,52],[118,83],[121,139],[111,108],[109,131],[113,154],[113,194],[104,196]);
const seatFar = p([130,52],[142,83],[139,139],[149,108],[151,131],[147,154],[147,194],[156,196]);
const frontStand = p([130,43],[118,73],[122,123],[108,103],[111,126],[115,156],[114,192],[106,196]);
const frontFar = p([130,43],[142,73],[138,123],[152,103],[149,126],[145,156],[146,192],[154,196]);
const floor = {facing:"front"};
const sitting = {facing:"front",equipmentPaths:frontChair};
const floorScene = "floor";

const turnedLeft = heads(arms(seat,[113,86],[98,104],[127,99]),[123,52]);
const turnedRight = heads(arms(seat,[128,85],[120,106],[135,100]),[137,52]);
const crossed = arms(seat,[118,83],[110,105],[140,88]);
const crossedFar = arms(seatFar,[142,83],[150,105],[121,88]);
const turnChair=clip("Oberkörperrotation im Sitzen",floorScene,[crossed,turnedLeft,turnedRight],
  ["Hände vor der Brust","Sanft nach links drehen","Über die Mitte nach rechts"],
  ["Setz dich aufrecht hin und verschränk locker die Arme. Beide Füße stehen stabil.","Dreh den Brustkorb ein kleines Stück zur Seite. Becken und Knie bleiben nach vorn gerichtet.","Geh ruhig über die Mitte und dreh dich zur anderen Seite. Nicht rucken."],
  {...sitting,farPoses:[crossedFar,arms(seatFar,[136,85],[145,106],[118,92]),arms(seatFar,[149,84],[161,103],[130,96])],betweenPoses:[null,crossed],farBetweenPoses:[null,crossedFar]});

const calfBase=p([126,61],[126,89],[117,124],[150,101],[181,89],[102,153],[92,191],[112,196]);
const calfLean=p([144,62],[142,89],[131,126],[163,108],[181,89],[111,155],[92,191],[112,196]);
const calfFar=p([126,61],[126,89],[117,124],[150,101],[181,89],[147,154],[145,191],[165,196]);
const wallCalf=loop("Wadendehnung an der Wand","frontWall",calfBase,calfLean,
  ["Schrittstellung","Ruhig nach vorn","Spannung lösen"],
  ["Stütze dich an der Wand ab. Setz den hinteren Fuß zurück und lass die Ferse unten.","Verlagere das Gewicht etwas auf das vordere Bein. Halt das hintere Knie lang und die Ferse am Boden.","Löse die Dehnung ruhig und wechsle dann die Seite. Nicht wippen."],
  {farPoses:[calfFar,legs(calfFar,[158,151],[145,191],[165,196]),calfFar]});

const circleBase=p([108,57],[107,84],[107,137],[114,111],[127,127],[148,142],[175,171],[189,157]);
const circleDown=legs(circleBase,[148,142],[175,171],[186,183]);
const circleRight=legs(circleBase,[148,142],[175,171],[198,170]);
const circleLeft=legs(circleBase,[148,142],[175,171],[178,170]);
const footCircle=loop("Fußkreisen im Sitzen","seatKnee",circleBase,circleDown,
  ["Fuß locker anheben","Kleinen Kreis zeichnen","In die Gegenrichtung"],
  ["Sitz stabil. Heb einen Fuß leicht und halte das Knie so ruhig wie möglich.","Führe die Fußspitze einmal langsam in einem kleinen Kreis; nur im Sprunggelenk bewegen.","Die Figur beendet einen Kreis. Wiederhole in Gegenrichtung und wechsle danach den Fuß."],
  {supportPose:p([108,57],[107,84],[107,137],[114,111],[127,127],[146,141],[140,192],[161,196]),betweenPoses:[circleRight,circleLeft]});

const reaches=arms(seat,[125,76],[119,50],[129,27]);
const bendRight=arms(seatFar,[148,89],[153,110],[147,135]);
const sideReach=loop("Seitliches Strecken im Sitzen",floorScene,seat,heads(reaches,[139,54]),
  ["Aufrecht sitzen","Arm heben und sanft neigen","Zur Mitte und Seite wechseln"],
  ["Setz dich stabil hin. Beide Sitzbeinhöcker tragen dein Gewicht.","Führe einen Arm nach oben und neige dich ein wenig zur anderen Seite. Ruhig weiteratmen.","Richte dich wieder auf. Senke den Arm und wechsle die Seite."],
  {...sitting,farPoses:[seatFar,bendRight,seatFar]});

const neckCenter=arms(seat,[118,83],[111,109],[118,145]);
const neckFar=arms(seatFar,[142,83],[149,109],[142,145]);
const neckTurn=clip("Kopf sanft zur Seite drehen",floorScene,[neckCenter,heads(neckCenter,[122,53]),heads(neckCenter,[138,53])],
  ["Geradeaus schauen","Kopf sanft nach links","Über die Mitte nach rechts"],
  ["Setz dich aufrecht hin. Schultern entspannt, Blick geradeaus.","Dreh nur den Kopf ein kleines Stück. Die Schultern bleiben ruhig.","Kehre erst zur Mitte zurück. Dann dreh den Kopf zur anderen Seite, ohne mit den Händen zu ziehen."],
  {...sitting,facing:"front",farPoses:[neckFar,neckFar,neckFar],betweenPoses:[null,neckCenter]});

const quadStart=p([123,43],[122,73],[119,124],[117,100],[119,124],[123,155],[123,193],[146,196]);
const quadHold=p([123,43],[122,73],[119,124],[104,103],[91,135],[121,156],[91,135],[88,150]);
const quadFar=p([123,43],[122,73],[121,124],[146,100],[170,103],[126,156],[125,192],[148,196]);
const quadStretch=loop("Vorderen Oberschenkel im Stehen dehnen","rail",quadStart,quadHold,
  ["Sicher abstützen","Ferse sanft zum Gesäß","Ruhig lösen"],
  ["Halte dich seitlich an einer festen Stütze fest. Verlager dein Gewicht auf das Standbein.","Beug das freie Knie. Führe die Ferse nur so weit zum Gesäß, wie ein leichter Zug möglich ist.","Setz den Fuß langsam ab. Die Knie bleiben nah beieinander; kein Hohlkreuz."],
  {farPoses:[quadFar,quadFar,quadFar]});

const kneelStart=p([126,48],[123,77],[122,126],[138,105],[171,114],[153,164],[157,192],[180,196]);
const kneelFront=p([139,49],[136,77],[135,126],[149,106],[171,114],[158,164],[157,192],[180,196]);
const kneelRear=p([126,48],[123,77],[122,126],[138,105],[171,114],[112,192],[74,192],[65,193]);
const hipFlex=loop("Hüftbeuger im Halbkniestand dehnen","mat",kneelStart,kneelFront,
  ["Halbkniestand einnehmen","Becken etwas nach vorn","Zurück und wechseln"],
  ["Polstere das hintere Knie. Der vordere Fuß steht flach, das Becken ist aufgerichtet.","Verlagere das Becken leicht nach vorn, ohne den Rücken durchzudrücken. Ein sanfter Zug reicht.","Geh zurück. Bei Kniedruck oder Schmerzen lass diese Dehnung aus."],
  {equipmentPaths:["M171 114h31m-10 2v75"],farPoses:[kneelRear,kneelRear,kneelRear]});

const hamStart=p([63,181],[86,184],[132,184],[99,157],[134,143],[139,135],[180,140],[186,126]);
const hamTop=p([63,181],[86,184],[132,184],[98,156],[136,141],[140,136],[143,94],[155,89]);
const hamFar=p([63,181],[86,184],[131,184],[110,161],[134,146],[158,149],[183,191],[207,195]);
const hamStretch=loop("Oberschenkelrückseite im Liegen dehnen","mat",hamStart,hamTop,
  ["Oberschenkel halten","Knie sanft strecken","Ruhig zurück"],
  ["Leg dich auf den Rücken und fass den Oberschenkel von hinten. Der Kopf bleibt auf der Matte.","Strecke das Knie sanft, bis du einen leichten Zug spürst. Zieh nicht am Knie selbst.","Beuge das Knie wieder und wechsle die Seite. Nicht federn."],
  {facing:"up",farPoses:[hamFar,hamFar,hamFar]});

const chestClosed=arms(seat,[118,83],[103,108],[124,105]);
const chestOpen=arms(seat,[118,83],[93,101],[71,94]);
const chestClosedFar=arms(seatFar,[142,83],[157,108],[136,105]);
const chestOpenFar=arms(seatFar,[142,83],[167,101],[189,94]);
const chestOpenClip=loop("Brust öffnen im Sitzen",floorScene,chestClosed,chestOpen,
  ["Entspannt sitzen","Brust sanft öffnen","Arme wieder nach vorn"],
  ["Setz dich aufrecht hin und halte die locker gebeugten Arme vor dir.","Öffne die Arme locker zu den Seiten. Lass die Schultern unten und den Rücken ruhig.","Bring die Arme wieder nach vorn. Ein leichter Zug reicht."],
  {...sitting,farPoses:[chestClosedFar,chestOpenFar,chestClosedFar]});

const gluteSetup=p([63,181],[86,184],[132,184],[104,163],[139,147],[155,147],[183,190],[205,195]);
const gluteCross=p([63,181],[86,184],[132,184],[104,157],[153,151],[162,138],[153,154],[149,164]);
const gluteDraw=p([63,181],[86,184],[132,184],[102,161],[145,142],[155,130],[145,148],[140,158]);
const gluteLower=p([63,181],[86,184],[132,184],[105,163],[137,146],[163,135],[183,181],[199,187]);
const glutePull=p([63,181],[86,184],[132,184],[102,161],[145,142],[155,128],[172,163],[188,169]);
const gluteStretch=clip("Gesäß sanft im Liegen dehnen","mat",[gluteSetup,gluteCross,gluteDraw],
  ["Füße aufstellen","Knöchel überkreuzen","Unteres Bein etwas heranholen"],
  ["Leg dich auf den Rücken und stelle beide Füße auf. Schultern liegen entspannt.","Lege einen Knöchel auf den anderen Oberschenkel, nicht auf das Knie. In der Seitenansicht erscheint die Figur verkürzt.","Falls angenehm, hol das untere Bein ein wenig heran. Nicht auf das obere Knie drücken. Löse dann ruhig."],
  {facing:"up",farPoses:[gluteSetup,gluteLower,glutePull]});

// Arena-Stützübungen: Vorderer und hinterer Arm / Beine haben eigene Kontaktpunkte.
const plank=p([174,102],[164,129],[117,147],[165,158],[165,191],[85,162],[57,184],[67,196]);
const climb=p([174,102],[164,129],[117,147],[165,158],[165,191],[145,151],[104,175],[113,185]);
const plankFar=p([174,102],[159,132],[113,148],[159,159],[160,192],[82,162],[53,184],[63,196]);
const mountain=loop("Mountain Climbers langsam","mat",plank,climb,
  ["Hoher Stütz","Knie nach vorn","Fuß zurück und wechseln"],
  ["Stütz dich auf Händen und Füßen ab. Hände unter den Schultern, Rücken ruhig.","Führe ein Knie langsam unter den Körper. Der andere Fuß und beide Hände bleiben am Boden.","Führ das Bein zurück. Dann die Seite wechseln, ohne zu springen."],
  {farPoses:[plankFar,plankFar,plankFar]});

const dogBase=p([159,99],[142,126],[98,129],[143,158],[143,191],[102,190],[62,192],[51,194]);
const dogReach=legs(dogBase,[65,131],[32,135],[28,143]);
const dogFarBase=p([159,99],[138,130],[96,131],[139,159],[138,191],[98,192],[60,194],[51,195]);
const dogFarReach=arms(dogFarBase,[138,130],[170,126],[206,123]);
const dog=loop("Bird Dog","mat",dogBase,dogReach,
  ["Vierfüßlerstand","Diagonal strecken","Ruhig absetzen"],
  ["Hände unter die Schultern, Knie unter die Hüften. Blick zur Matte.","Streck einen Arm und das gegenüberliegende Bein. Der andere Arm und das andere Knie bleiben unten.","Setz Hand und Knie kontrolliert ab. Becken ruhig halten, dann die Gegenseite."],
  {farPoses:[dogFarBase,dogFarReach,dogFarBase]});

const deadStart=p([73,181],[96,183],[139,183],[97,155],[94,126],[144,142],[179,143],[187,131]);
const deadReach=legs(deadStart,[170,168],[206,166],[219,175]);
const deadFar=p([73,182],[98,183],[143,183],[101,154],[102,126],[150,142],[186,146],[196,135]);
const deadFarReach=arms(deadFar,[98,183],[69,173],[42,170]);
const deadBug=loop("Dead Bug","mat",deadStart,deadReach,
  ["Knie und Arme oben","Diagonal absenken","Zurück und wechseln"],
  ["Leg dich auf den Rücken. Knie etwa über der Hüfte; Hände über die Schultern.","Führe einen Arm über Kopf und streck das gegenüberliegende Bein nur so weit, wie der Rücken stabil bleibt.","Kehre langsam zurück und wechsle die Diagonale. Nicht ins Hohlkreuz ausweichen."],
  {facing:"up",farPoses:[deadFar,deadFarReach,deadFar]});

const sideOpen=p([143,43],[133,75],[135,123],[122,105],[132,128],[110,153],[103,191],[92,196]);
const sideOpenFar=p([143,43],[155,75],[151,123],[169,101],[177,125],[168,155],[177,191],[189,196]);
const sideClose=p([154,44],[143,75],[146,124],[129,104],[140,127],[144,155],[151,191],[142,196]);
const sideCloseFar=p([154,44],[165,75],[162,124],[177,101],[185,126],[168,155],[177,191],[190,196]);
const stepTouch = clip("Seitwärtsschritte ohne Sprung",floorScene,[frontStand,sideOpen,sideClose],
  ["Locker stehen","Seitlich raus","Antippen und zurück"],
  ["Steh locker mit etwas Abstand zwischen den Füßen.","Geh mit einem Fuß seitwärts. Knie bleiben weich, kein Sprung.","Tipp mit dem anderen Fuß daneben. Dann wechsle die Richtung."],
  {...floor,farPoses:[frontFar,sideOpenFar,sideCloseFar]});
const danceIn=p([144,43],[132,74],[134,123],[110,96],[109,115],[118,156],[107,190],[96,196]);
const danceOut=p([161,45],[150,76],[154,123],[136,98],[125,102],[146,156],[142,191],[129,196]);
const danceBack=p([146,44],[136,75],[136,123],[115,102],[124,121],[118,154],[111,190],[100,196]);
const danceRight=p([144,43],[156,75],[150,123],[169,99],[180,124],[157,156],[161,192],[174,196]);
const danceRightOut=p([161,45],[172,76],[170,123],[186,101],[191,119],[183,156],[184,190],[195,196]);
const danceRightBack=p([146,44],[158,75],[152,123],[172,104],[183,113],[162,154],[164,190],[175,196]);
const dance=clip("Tanzen ohne Sprünge",floorScene,[danceIn,danceOut,danceBack],
  ["Rhythmus finden","Seitlicher Tanzschritt","Zurück in den Grundschritt"],
  ["Stell dich auf eine freie, rutschfeste Fläche. Lass die Knie weich.","Geh im Takt zur Seite und lass die Arme natürlich mitschwingen. Füße bleiben ohne Sprung.","Geh kontrolliert zurück und variiere die Richtung, wenn du dich sicher fühlst."],
  {...floor,farPoses:[danceRight,danceRightOut,danceRightBack]});
const skaterSide=p([148,59],[136,88],[140,131],[121,113],[139,132],[132,159],[141,191],[133,197]);
const skaterSideFar=p([148,59],[160,88],[154,133],[174,115],[158,141],[177,157],[178,191],[192,197]);
const skaterBehind=p([163,61],[148,89],[152,134],[128,110],[147,127],[156,163],[173,189],[187,194]);
const skaterBehindFar=p([163,61],[173,89],[166,134],[190,116],[197,136],[181,157],[178,191],[192,197]);
const skater=clip("Skater Steps",floorScene,[frontStand,skaterSide,skaterBehind],
  ["Bereit stehen","Seitlich belasten","Hinten antippen"],
  ["Beuge Knie und Hüfte etwas. Blick nach vorn.","Schritt zur Seite. Beug das Standbein und halte das Knie in Richtung Fuß.","Führ das freie Bein locker schräg hinter das Standbein. Tipp kurz auf und wechsle anschließend zur anderen Seite."],
  {...floor,farPoses:[frontFar,skaterSideFar,skaterBehindFar]});

const stepBox=["M120 198v-37h88v37M121 161h89"];
const boxSetup=p([105,47],[105,76],[103,125],[116,102],[128,119],[130,138],[132,155],[155,158]);
const boxTop=p([148,19],[146,47],[143,95],[158,74],[166,94],[144,125],[132,155],[155,158]);
const boxRear=p([105,47],[100,77],[97,123],[105,105],[119,125],[100,157],[92,193],[114,197]);
const boxRearTop=p([148,19],[141,48],[137,96],[139,74],[153,92],[140,126],[144,155],[168,158]);
const stepUp=loop("Step-up auf eine niedrige Stufe",floorScene,boxSetup,boxTop,
  ["Ganzen Fuß aufsetzen","Kontrolliert hochsteigen","Ruhig zurück auf den Boden"],
  ["Stell einen ganzen Fuß auf eine niedrige, stabile Stufe. Der andere Fuß bleibt zunächst unten.","Verlagere dein Gewicht auf den oberen Fuß und steig hoch. Nach unten nicht abspringen.","Steig kontrolliert zurück, dann wechsle das führende Bein."],
  {equipmentPaths:stepBox,farPoses:[boxRear,boxRearTop,boxRear]});

const stepRail=["M103 198v-23h36v-28h39v-28h52M120 113l87-65m-83 62v65m66-115v61"];
const stairStart=p([101,52],[100,80],[98,125],[122,108],[128,108],[115,150],[109,170],[132,172]);
const stairMiddle=p([133,34],[128,62],[126,109],[151,88],[154,89],[155,127],[147,141],[171,144]);
const stairEnd=p([162,28],[159,53],[156,93],[178,69],[182,68],[187,106],[184,114],[206,116]);
const stairFarStart=p([101,52],[94,82],[93,127],[103,104],[112,122],[90,163],[87,193],[109,196]);
const stairFarMid=p([133,34],[122,64],[120,109],[130,87],[143,102],[120,145],[111,169],[132,172]);
const stairFarEnd=p([162,28],[153,55],[151,94],[163,79],[173,91],[151,122],[148,141],[173,144]);
const stair=clip("Treppensteigen mit Geländer",floorScene,[stairStart,stairMiddle,stairEnd],
  ["Geländer nutzen","Nächste Stufe vollständig betreten","Einzeln weitersteigen"],
  ["Greif das Geländer und setz den ersten Fuß vollständig auf die Stufe.","Verlagere das Gewicht ruhig und nimm die nächste Stufe. Nicht springen.","Steig Stufe für Stufe. Geh später in ruhigem Tempo am Geländer zurück."],
  {equipmentPaths:stepRail,farPoses:[stairFarStart,stairFarMid,stairFarEnd]});

const walkA=p([87,49],[85,78],[82,122],[101,99],[112,111],[101,154],[117,189],[138,195]);
const walkB=p([126,48],[123,77],[118,123],[109,100],[113,121],[125,151],[117,188],[139,195]);
const walkC=p([157,49],[154,78],[150,123],[171,99],[181,111],[170,150],[187,189],[207,195]);
const walkF1=p([87,49],[82,78],[78,124],[64,100],[70,121],[68,154],[54,185],[65,194]);
const walkF2=p([126,48],[119,78],[114,124],[140,99],[151,112],[143,150],[152,189],[174,195]);
const walkF3=p([157,49],[150,78],[146,124],[132,100],[140,121],[139,155],[151,188],[173,194]);
const walks=(title,labels,cues)=>clip(title,floorScene,[walkA,walkB,walkC],labels,cues,{farPoses:[walkF1,walkF2,walkF3]});
const walk=walks("Zügiges Gehen",["Locker beginnen","Schritt für Schritt","Im Sprechtempo bleiben"],
  ["Geh auf sicherem Untergrund locker los.","Lass die Arme ruhig mitschwingen und roll den Fuß natürlich ab.","Wähle ein zügiges Tempo, bei dem du noch in ganzen Sätzen sprechen kannst."]);
const slowWalkA=p([91,49],[89,78],[89,122],[99,104],[105,126],[103,156],[116,189],[136,195]);
const slowWalkB=p([116,49],[115,78],[115,122],[109,103],[111,127],[118,156],[115,189],[135,195]);
const slowWalkC=p([140,49],[139,78],[139,123],[149,104],[154,127],[151,155],[164,189],[184,195]);
const slowFarA=p([91,49],[86,78],[86,123],[79,105],[84,128],[76,154],[69,188],[86,195]);
const slowFarB=p([116,49],[112,78],[112,123],[121,103],[126,126],[127,155],[137,189],[158,195]);
const slowFarC=p([140,49],[135,78],[136,124],[129,105],[133,128],[132,156],[136,189],[154,195]);
const recoveryWalk=clip("Lockeres Ausgehen",floorScene,[slowWalkA,slowWalkB,slowWalkC],
  ["Tempo senken","Entspannt weitergehen","Ruhig auslaufen"],
  ["Senke nach der Belastung dein Tempo schrittweise.","Geh ohne Schrittziel weiter. Lass die Schultern locker.","Bleib beim ruhigen Gehen. Mach Pause, wenn du dich unwohl fühlst."],
  {farPoses:[slowFarA,slowFarB,slowFarC]});
const aquaA=p([80,49],[78,78],[76,124],[96,98],[108,113],[96,156],[110,190],[133,196]);
const aquaB=p([105,48],[103,79],[99,124],[91,105],[102,121],[104,149],[110,189],[132,196]);
const aquaC=p([132,49],[130,79],[129,124],[149,100],[160,114],[147,151],[157,188],[179,196]);
const aqua=clip("Gehen im flachen Becken",floorScene,[aquaA,aquaB,aquaC],
  ["Sicher hinstellen","Langsam durchs Wasser","Locker weitergehen"],
  ["Nur im erlaubten, flachen Bereich üben, in dem du sicher stehen kannst.","Mach kleine Schritte gegen das Wasser. Die Arme bewegen sich locker mit.","Bleib nahe am Rand und halte das Tempo kontrolliert."],
  {equipmentPaths:["M25 114q7-4 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0M25 137h195M25 160h195"],farPoses:[legs(aquaA,[63,155],[53,192],[74,196]),legs(aquaB,[86,156],[81,189],[101,196]),legs(aquaC,[115,156],[109,190],[129,195])]});
const jogNear=p([126,45],[120,73],[116,118],[142,93],[153,80],[137,149],[126,179],[141,191]);
const jogFar=p([126,45],[115,74],[112,120],[100,100],[119,96],[99,148],[84,138],[76,153]);
const walkJog=clip("Gehen und lockeres Joggen im Wechsel",floorScene,[walkA,jogNear,walkC],
  ["Gehphase","Kurzer, ruhiger Trab","Längere Gehphase"],
  ["Wärme dich erst mit Gehen auf.","Bei einem kurzen Trab sind die Arme locker gebeugt. Kein Sprint; die Dauer im Clip ist keine Vorgabe.","Wechsle wieder in einen längeren Gehabschnitt, bevor du erneut trabst."],
  {farPoses:[walkF1,jogFar,walkF3]});

// Pedal axle contacts follow a full revolution via intermediate quarter poses.
const pedal=(heel,toe,knee)=>p([145,48],[133,76],[109,111],[151,89],[171,92],knee,heel,toe);
const pedalA=pedal([120,128],[143,130],[144,112]);
const pedalB=pedal([141,151],[163,151],[157,122]);
const pedalC=pedal([120,173],[143,173],[138,140]);
const pedalD=pedal([100,151],[123,151],[125,130]);
const cycleGear=["M74 194h111m-100 0V178h83v16M108 178v-70m-17 1h32m46 85V103m-2 0 7-14-14-2M132 151m-22 0a22 22 0 1 1 44 0a22 22 0 1 1-44 0"];
const roadGear=["M63 164m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0M196 164m-35 0a35 35 0 1 1 70 0a35 35 0 1 1-70 0M63 164l43-54 26 41H78m28-41h53l37 54m-37-54 13-21-10-4m-30 66 27-41m-64 0h24"];
const cycle=(title,gear,cues)=>loop(title,floorScene,pedalA,pedalC,
  ["Pedal im oberen Bereich","Rund nach unten treten","Die Umdrehung beenden"],cues,
  {equipmentPaths:gear,farPoses:[pedalC,pedalA,pedalC],betweenPoses:[pedalB,pedalD],farBetweenPoses:[pedalD,pedalB]});
const stationary=cycle("Locker Rad fahren am Ergometer",cycleGear,
  ["Stell den Sattel passend ein. Greif die Griffe locker.","Tritt mit wenig Widerstand gleichmäßig. Streck das Knie am unteren Pedalpunkt nicht durch.","Bleib bei einem runden, ruhigen Tritt. Tempo und Dauer wählst du selbst."]);
const outdoor=cycle("Radfahren auf ebener Strecke",roadGear,
  ["Wähle eine ebene, verkehrsarme Strecke. Trag einen passenden Helm.","Fahr locker und in einem Gang, der dich gleichmäßig treten lässt.","Schau auf die Strecke und den Verkehr. Bleib bei einem Tempo, bei dem du sprechen kannst."]);

const ellipse=(elbow,hand,knee,heel,toe)=>p([135,39],[132,71],[125,121],elbow,hand,knee,heel,toe);
const crossA=ellipse([151,99],[164,85],[152,143],[159,176],[181,178]);
const crossB=ellipse([153,97],[165,80],[132,150],[126,169],[147,171]);
const crossC=ellipse([149,107],[160,99],[113,153],[93,186],[116,189]);
const crossD=ellipse([149,105],[162,94],[132,152],[126,191],[147,194]);
const cross=loop("Crosstrainer locker",floorScene,crossA,crossC,
  ["Stabil greifen","Ruhig gleiten","Gleichmäßig weiter"],
  ["Stell beide Füße sicher auf die Pedale. Halte die Griffe locker und den Oberkörper aufrecht.","Führe die Füße mit den Pedalen in einer ruhigen, flachen Ovalbewegung. Die Füße bleiben auf den Pedalen.","Halte den Widerstand am Anfang niedrig und bleib bei einem gleichmäßigen Tritt."],
  {equipmentPaths:["M68 198h153m-32-3 15-48v-32h-35m-39 76 58-19h24m-144 19 39-12m61-18 25-63-31-13m35 53 24 6v52"],farPoses:[crossC,crossA,crossC],betweenPoses:[crossB,crossD],farBetweenPoses:[crossD,crossB]});

export const mobilityCardioRecoveryClips = Object.freeze({
  "turn-chair":turnChair,
  "wall-calf":wallCalf,
  "ankle-circle":footCircle,
  "arm-reach":sideReach,
  "neck-turn-sitting":neckTurn,
  "quad-stretch-standing":quadStretch,
  "half-kneeling-hip-flexor":hipFlex,
  "supine-hamstring":hamStretch,
  "easy-walk":walk,
  "stationary-bike":stationary,
  "low-step-touch":stepTouch,
  "elliptical":cross,
  "stairs":stair,
  "bike-outdoor-easy":outdoor,
  "dance-no-jumps":dance,
  "aqua-walk":aqua,
  "walk-jog-easy":walkJog,
  "recovery-walk":recoveryWalk,
  "recovery-chest":chestOpenClip,
  "recovery-glute":gluteStretch,
  "bodyweight-18":deadBug,
  "bodyweight-19":dog,
  "bodyweight-22":mountain,
  "bodyweight-23":stepUp,
  "bodyweight-29":skater,
});
