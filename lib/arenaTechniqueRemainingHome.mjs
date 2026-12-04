// Original technique figures for previously unillustrated home/bodyweight entries.
// Each frame is [head, shoulder, hip, elbow, hand, knee, heel, toe] in 260 by 219 design units.
const p=(head,shoulder,hip,elbow,hand,knee,heel,toe)=>[head,shoulder,hip,elbow,hand,knee,heel,toe];
const leg=(pose,knee,heel,toe)=>[...pose.slice(0,5),knee,heel,toe];
const arm=(pose,elbow,hand)=>[...pose.slice(0,3),elbow,hand,...pose.slice(5)];
const clip=(title,scene,poses,labels,cues,options={})=>({
  title,scene,poses,labels,cues,facing:"right",prop:null,supportPose:null,...options,
});
const loop=(title,scene,start,active,labels,cues,options={})=>clip(title,scene,[start,active,start],labels,cues,options);
const front={facing:"front"};
const both=(farStart,farActive,options={})=>({...options,farPoses:[farStart,farActive,farStart]});
const stableRail=["M171 104h33m-8 1v91"];
const frontRail=["M145 111h60m-10 2v84"];
const floorRight=p([133,47],[131,74],[126,124],[138,101],[146,126],[132,159],[129,192],[151,196]);
const frontLeft=p([130,44],[117,76],[121,123],[108,103],[111,127],[109,155],[109,192],[100,196]);
const frontRight=p([130,44],[143,76],[139,123],[152,103],[149,127],[151,155],[151,192],[160,196]);

const closeStart=p([171,103],[153,131],[111,147],[155,161],[155,191],[77,163],[47,183],[57,196]);
const closeBottom=p([183,149],[165,164],[116,168],[133,181],[155,191],[78,174],[47,183],[57,196]);
const closeFarStart=p([171,103],[150,134],[105,149],[150,163],[151,190],[73,165],[43,185],[54,196]);
const closeFarBottom=p([183,149],[161,168],[111,171],[130,181],[151,190],[73,175],[43,185],[54,196]);
const closePush=loop("Enge Liegestütze","mat",closeStart,closeBottom,
  ["Hände eng setzen","Ellenbogen dicht führen","Wieder hochdrücken"],
  ["Setz die Hände etwa schulterbreit oder etwas enger auf. Die Füße stützen dich wie beim Liegestütz.","Senk den Brustkorb kontrolliert. Ellenbogen bleiben dichter an den Rippen als beim breiten Liegestütz.","Drück dich zurück in den hohen Stütz. Kopf und Becken bleiben in der Körperlinie."],
  both(closeFarStart,closeFarBottom));

const pikeStart=p([166,85],[152,108],[109,67],[162,145],[174,191],[81,121],[54,188],[69,196]);
const pikeLow=p([186,153],[158,135],[110,80],[146,165],[174,191],[80,124],[54,188],[69,196]);
const pike=loop("Pike Push-ups","mat",pikeStart,pikeLow,
  ["Umgekehrtes V","Kopf sanft nach vorn","Weg vom Boden drücken"],
  ["Stell Hände und Füße auf und heb die Hüfte hoch. Knie dürfen leicht gebeugt bleiben.","Beug die Arme und führ den Kopf kontrolliert Richtung Matte, etwas vor die Hände. Nicht auf dem Kopf abstützen.","Drück über die Hände wieder hoch. Lass die Hüfte oben und bewege dich nur im kontrollierten Bereich."]);

const pausedStart=p([134,43],[131,73],[125,121],[142,101],[150,122],[128,157],[126,191],[150,196]);
const pausedDepth=p([155,69],[143,95],[105,131],[163,112],[184,112],[147,150],[126,191],[150,196]);
const pauseSquat=loop("Kniebeugen mit Pause","floor",pausedStart,pausedDepth,
  ["Stabil stehen","Kurz unten halten","Kontrolliert hoch"],
  ["Stell die Füße stabil auf und spanne den Rumpf an.","Beug Hüfte und Knie. Halte die Position kurz, ohne auszuweichen oder zu federn.","Drück dich über beide Füße hoch. Wähle eine Tiefe, in der der Halt sauber bleibt."]);

const lungeStart=p([132,47],[130,75],[127,124],[140,102],[146,122],[131,159],[129,192],[153,196]);
const lungeOther=p([132,47],[124,77],[124,125],[120,104],[128,123],[125,160],[124,192],[147,196]);
const lungeDown=p([132,75],[130,102],[129,145],[143,119],[151,139],[150,154],[150,192],[173,196]);
const lungeRear=p([132,75],[124,104],[126,146],[118,126],[124,143],[109,185],[77,183],[67,196]);
const lungeFrontStart=leg(lungeStart,[150,155],[150,192],[173,196]);
const forwardRear=leg(lungeOther,[128,159],[123,192],[146,196]);
const forwardLead=p([156,72],[153,100],[152,143],[168,118],[175,142],[181,152],[183,191],[207,196]);
const forwardTail=p([156,72],[146,102],[149,143],[141,123],[150,143],[135,183],[118,178],[111,194]);
const backLunge=loop("Ausfallschritte rückwärts","floor",lungeFrontStart,lungeDown,
  ["Vorderen Fuß fest lassen","Schritt zurück und absenken","Vorn abdrücken"],
  ["Stell dich aufrecht hin. Der vordere Fuß bleibt während der Wiederholung fest.","Setz den anderen Fuß nach hinten und beuge beide Knie kontrolliert.","Drück dich über den vorderen Fuß wieder hoch und bring den hinteren Fuß zurück. Seiten wechseln."],
  {...both(lungeOther,lungeRear),farBetweenPoses:[leg(lungeOther,[109,156],[91,175],[82,194]),null]});
const forwardLunge=loop("Ausfallschritte vorwärts","floor",lungeStart,forwardLead,
  ["Aufrecht starten","Schritt nach vorn","Zum Stand zurück"],
  ["Steh hüftbreit und richte den Blick nach vorn.","Schritt nach vorn und senk dich kontrolliert ab. Das vordere Knie folgt der Fußrichtung.","Drück dich über den vorderen Fuß zurück. Nicht am Boden abfedern."],
  {...both(forwardRear,forwardTail),betweenPoses:[leg(lungeStart,[170,140],[176,174],[193,184]),null]});
const splitStart=p([148,45],[145,75],[139,122],[156,102],[162,125],[163,154],[161,192],[184,196]);
const splitBackStart=p([148,45],[138,75],[136,124],[133,100],[141,125],[115,158],[90,180],[80,195]);
const splitDown=p([145,72],[141,100],[139,145],[153,123],[161,144],[163,153],[161,192],[184,196]);
const splitBackDown=p([145,72],[134,101],[136,144],[129,124],[139,145],[111,185],[90,180],[80,195]);
const splitSquat=loop("Split Squats","floor",splitStart,splitDown,
  ["Schrittstellung halten","Senkrecht absenken","Wieder hoch, Füße bleiben"],
  ["Stell einen Fuß vor und einen zurück. Die hintere Ferse darf angehoben sein.","Beug beide Knie und senk den Körper zwischen die Füße. Das vordere Knie folgt den Zehen.","Drück dich ruhig hoch, ohne bei jeder Wiederholung einen Schritt zu machen. Erst nach dem Satz wechseln."],
  both(splitBackStart,splitBackDown));
const sideStill=p([129,45],[117,75],[120,124],[101,103],[113,124],[110,157],[110,191],[99,196]);
const sideStillFar=p([129,45],[141,75],[138,124],[156,103],[144,124],[149,157],[150,191],[160,196]);
const sideBend=p([167,73],[152,101],[150,145],[135,114],[151,134],[139,167],[110,191],[99,196]);
const sideBendFar=p([167,73],[173,98],[170,145],[185,117],[174,138],[192,159],[185,191],[199,196]);
const sideLunge=loop("Seitliche Ausfallschritte","floor",sideStill,sideBend,
  ["Füße unter der Hüfte","Seitlich in die Hüfte setzen","Zur Mitte zurückdrücken"],
  ["Steh aufrecht. Fußspitzen zeigen grob nach vorn.","Mach einen breiteren Schritt zur Seite und beuge das belastete Knie. Das andere Bein bleibt lang, der Hauptfuß flach.","Drück dich über das belastete Bein zur Mitte zurück. Danach die andere Seite."],
  both(sideStillFar,sideBendFar,front));

const monoBridgeSetup=p([63,181],[86,184],[132,184],[105,190],[126,190],[163,148],[190,140],[203,132]);
const monoBridgeRise=p([63,181],[86,183],[132,152],[105,189],[126,189],[165,126],[194,118],[207,111]);
const monoBridgeSupport=p([63,181],[86,185],[132,184],[106,190],[126,190],[158,141],[179,191],[201,195]);
const monoBridgeSupportRise=p([63,181],[86,184],[132,152],[106,189],[126,189],[159,135],[179,191],[201,195]);
const oneBridge=loop("Einbeinige Glute Bridge","mat",monoBridgeSetup,monoBridgeRise,
  ["Einen Fuß flach aufstellen","Becken gleichmäßig heben","Langsam senken"],
  ["Leg dich auf den Rücken. Ein Fuß steht fest; das andere Bein hebst du locker an.","Drück über den Bodenfuß und heb beide Beckenseiten gleichmäßig. Nicht ins Hohlkreuz ausweichen.","Lass das Becken langsam sinken. Kopf und Schultern bleiben auf der Matte."],
  both(monoBridgeSupport,monoBridgeSupportRise,{facing:"up"}));

const calfOneBase=p([126,47],[125,74],[125,124],[144,102],[171,104],[128,157],[125,192],[147,196]);
const calfOneTop=p([128,37],[128,65],[128,114],[149,94],[171,104],[133,148],[133,176],[147,196]);
const calfBent=p([126,47],[122,75],[122,123],[142,100],[167,104],[116,156],[107,175],[122,185]);
const calfBentTop=p([128,37],[125,66],[125,114],[146,94],[167,104],[119,147],[110,167],[125,177]);
const calfOne=loop("Einbeiniges Wadenheben","rail",calfOneBase,calfOneTop,
  ["Auf einem Fuß stehen","Ferse heben","Ruhig absenken"],
  ["Nutze bei Bedarf eine feste Stütze. Heb das freie Bein leicht an.","Drück dich über den Fußballen des Standbeins hoch. Das freie Bein bleibt in der Luft.","Senke die Ferse langsam, ohne nach außen wegzukippen. Dann die Seite wechseln."],
  both(calfBent,calfBentTop));

const sidePlankStart=p([175,153],[155,168],[113,184],[153,191],[180,192],[76,184],[51,190],[62,197]);
const sidePlankUp=p([175,115],[154,135],[109,153],[152,190],[180,192],[76,173],[51,190],[62,197]);
const sidePlankFarStart=p([175,153],[149,168],[109,184],[126,162],[111,179],[72,183],[49,188],[60,194]);
const sidePlankFarUp=p([175,115],[149,136],[107,154],[125,131],[109,151],[74,169],[49,188],[60,194]);
const sidePlank=loop("Seitstütz","mat",sidePlankStart,sidePlankUp,
  ["Ellenbogen unter die Schulter","Hüfte seitlich heben","Kontrolliert ablegen"],
  ["Leg dich seitlich hin. Der untere Ellenbogen ist unter der Schulter, die Füße liegen übereinander oder versetzt.","Heb die Hüfte und bilde eine lange Linie von Kopf bis Füßen. Die obere Hand liegt locker an der Hüfte.","Senke die Hüfte kontrolliert zur Matte. Wechsel zur anderen Seite."],
  both(sidePlankFarStart,sidePlankFarUp));

const crunchBase=p([60,178],[83,183],[130,183],[97,169],[79,153],[156,142],[163,174],[181,181]);
const crunchRoll=p([60,178],[83,183],[122,165],[97,169],[79,153],[133,126],[152,141],[163,154]);
const crunchFarStart=p([60,178],[82,184],[128,185],[96,171],[78,155],[153,145],[161,176],[179,184]);
const crunchFarRoll=p([60,178],[82,184],[120,167],[96,171],[78,155],[131,128],[150,144],[161,157]);
const reverseCrunch=loop("Reverse Crunch","mat",crunchBase,crunchRoll,
  ["Beine angewinkelt","Becken zur Brust einrollen","Langsam absenken"],
  ["Leg dich auf den Rücken und bring die angewinkelten Beine in eine angenehme Ausgangsposition.","Rolle das Becken mit der Bauchmuskulatur leicht vom Boden. Knie kommen etwas Richtung Brust, ohne zu schwingen.","Senke das Becken kontrolliert auf die Matte. Kopf und Schultern bleiben liegen."],
  both(crunchFarStart,crunchFarRoll,{facing:"up"}));

const curlUpStart=p([63,181],[84,184],[133,184],[102,192],[122,192],[160,145],[181,191],[204,195]);
const curlUpRaise=p([68,151],[91,167],[133,184],[106,181],[124,186],[160,145],[181,191],[204,195]);
const curlUpFar=p([63,182],[82,184],[130,184],[100,191],[121,192],[162,188],[193,191],[216,195]);
const curlUpFarRaise=p([68,152],[89,168],[130,184],[105,181],[122,186],[162,188],[193,191],[216,195]);
const curlUp=loop("Curl-up","mat",curlUpStart,curlUpRaise,
  ["Rückenlage einnehmen","Schulterblätter leicht anheben","Wieder auf die Matte"],
  ["Leg dich auf den Rücken. Ein Knie ist gebeugt, das andere Bein bleibt lang. Hände können flach am unteren Rücken unterstützen.","Heb Kopf und Schultern ein kleines Stück an, ohne am Nacken zu ziehen oder dich aufzusetzen.","Senke die Schultern langsam. Becken und Beine bleiben ruhig."],
  both(curlUpFar,curlUpFarRaise,{facing:"up"}));

const wallSitStart=p([100,50],[97,78],[100,128],[114,103],[118,126],[111,159],[137,192],[160,196]);
const wallSitHold=p([100,79],[97,106],[100,151],[116,123],[125,144],[141,152],[137,192],[160,196]);
const wallSit=loop("Wall Sit","rearWall",wallSitStart,wallSitHold,
  ["Rücken an die Wand","In die Sitzposition gleiten","Über die Füße hoch"],
  ["Lehn dich mit dem Rücken an eine feste Wand. Stell die Füße etwas nach vorn.","Rutsch nur so weit abwärts, wie du sicher bleibst. Füße bleiben flach, Beine arbeiten ruhig.","Drück dich aus den Füßen zurück nach oben. Der Rücken gleitet an der Wand entlang."]);

const superStart=p([180,181],[158,184],[112,184],[181,190],[207,191],[78,188],[48,192],[32,194]);
const superHold=p([182,163],[160,173],[112,184],[184,171],[210,167],[78,177],[48,172],[34,171]);
const superman=loop("Superman Hold","mat",superStart,superHold,
  ["Bauchlage, Arme lang","Arme und Beine leicht anheben","Ruhig ablegen"],
  ["Leg dich auf den Bauch, führe die Arme nach vorn und schau zur Matte.","Hebe beide Arme und Beine leicht an. Bauch und Becken bleiben auf der Matte; nicht ins starke Hohlkreuz drücken.","Lege Arme und Beine kontrolliert ab. Nacken bleibt in Verlängerung des Rückens."]);

const yStart=p([130,61],[116,91],[119,137],[91,70],[68,47],[117,162],[115,193],[105,196]);
const yFarStart=p([130,61],[144,91],[141,137],[169,70],[192,47],[143,162],[145,193],[155,196]);
const yTop=p([130,61],[114,91],[119,137],[88,64],[63,41],[117,162],[115,193],[105,196]);
const yFarTop=p([130,61],[146,91],[141,137],[172,64],[197,41],[143,162],[145,193],[155,196]);
const yRaise=loop("Prone Y Raises","mat",yStart,yTop,
  ["Bauchlage von oben","Arme im Y leicht anheben","Kontrolliert absenken"],
  ["Leg dich bäuchlings auf die Matte und leg die Arme schräg vor dir ab. In der Aufsicht ist das Y zu sehen.","Streck die Arme schräg nach vorn zum Y, Daumen nach oben. Heb die gestreckten Arme nur leicht vom Boden.","Senke die Arme kontrolliert; Schultern nicht zu den Ohren ziehen. In der Aufsicht zeigt die Figur vor allem den Y-Winkel."],
  both(yFarStart,yFarTop,{...front,equipmentPaths:["M69 51l44 44m78-44-44 44"]}));

const bearBase=p([157,116],[143,140],[101,137],[143,169],[144,192],[103,177],[64,184],[67,196]);
const bearStep=p([174,117],[157,142],[115,139],[168,162],[179,191],[108,174],[64,184],[67,196]);
const bearEnd=p([192,116],[178,140],[134,138],[181,169],[181,192],[137,177],[95,184],[98,196]);
const bearFarBase=p([157,116],[140,141],[99,137],[140,169],[140,192],[104,176],[72,184],[75,196]);
const bearFarStep=p([174,117],[153,143],[112,140],[149,169],[140,192],[118,174],[92,185],[96,196]);
const bearFarEnd=p([192,116],[174,141],[132,139],[175,169],[175,191],[134,176],[103,184],[106,196]);
const bearCrawl=clip("Bear Crawl","mat",[bearBase,bearStep,bearEnd],
  ["Knie knapp über dem Boden","Diagonal klein vorgehen","Gegenseite nachsetzen"],
  ["Setz Hände unter Schultern und Füße hinter die Knie. Die Knie schweben knapp über der Matte.","Bewege eine Hand und den gegenüberliegenden Fuß ein kleines Stück nach vorn. Halte den Rücken ruhig.","Setz die andere Diagonale nach. Arbeite langsam, ohne das Becken hin und her zu drehen."],
  {farPoses:[bearFarBase,bearFarStep,bearFarEnd],betweenPoses:[p([166,116],[151,141],[108,138],[156,159],[164,177],[105,174],[64,184],[67,196]),null],farBetweenPoses:[leg(bearFarBase,[111,167],[82,173],[86,185]),null]});

const hollowBase=p([65,178],[86,184],[130,185],[101,165],[116,149],[149,143],[177,143],[193,135]);
const hollowHold=p([71,153],[90,172],[130,185],[63,164],[38,164],[169,172],[207,156],[222,159]);
const hollow=loop("Hollow Hold","mat",hollowBase,hollowHold,
  ["Knie zunächst gebeugt","Arme und Beine lang führen","Mit gebeugten Knien lösen"],
  ["Leg dich auf den Rücken. Heb die Beine an und neige das Becken leicht nach hinten.","Heb Kopf und Schultern etwas an und streck die Beine. Heb die Beine höher oder beug die Knie, wenn sich der untere Rücken löst.","Zieh zuerst die Knie zurück und leg dich wieder ab. Kein Luftanhalten."],{facing:"up"});

const hipAbduct=leg(frontLeft,[93,153],[70,182],[63,188]);
const hipSupport=arm(frontRight,[161,101],[174,108]);
const standingHip=loop("Bein seitlich heben","floor",frontLeft,hipAbduct,
  ["Gerade stehen","Bein klein zur Seite heben","Langsam senken"],
  ["Halte dich leicht am Stuhl oder an der Wand fest. Beide Fußspitzen zeigen nach vorn.","Heb ein gestrecktes Bein etwas zur Seite. Becken und Oberkörper bleiben gerade.","Senke das Bein langsam. Nicht mit Schwung oder mit seitlicher Rumpfneigung nachhelfen."],
  both(hipSupport,hipSupport,{...front,equipmentPaths:frontRail}));

const extBase=arm(floorRight,[150,101],[173,104]);
const extBack=leg(extBase,[112,156],[86,185],[93,192]);
const extSupport=leg(extBase,[132,158],[130,192],[151,196]);
const standingExtension=loop("Bein rückwärts heben","rail",extBase,extBack,
  ["Aufrecht abstützen","Bein klein nach hinten führen","Fuß wieder absetzen"],
  ["Halte dich leicht fest, beide Hüftknochen zeigen nach vorn.","Führe ein Bein gestreckt ein kleines Stück nach hinten. Der Oberkörper bleibt aufrecht.","Bring den Fuß ruhig zurück. Vermeide Ausweichbewegungen im unteren Rücken."],
  both(extSupport,extSupport));

const balanceA=arm(floorRight,[151,101],[172,103]);
const balanceB=leg(balanceA,[131,152],[120,180],[141,182]);
const balanceSupport=leg(balanceA,[128,159],[129,192],[151,196]);
const oneBalance=loop("Einbeinstand mit Stütze","rail",balanceA,balanceB,
  ["Stabile Lehne greifen","Einen Fuß knapp anheben","Sicher wieder absetzen"],
  ["Stell dich auf rutschfesten Boden neben eine feste Stütze.","Heb einen Fuß nur knapp ab. Blick und Oberkörper bleiben ruhig; halte dich so viel fest, wie du brauchst.","Setze den Fuß bei Unsicherheit sofort wieder ab und wechsle dann die Seite."],
  both(balanceSupport,balanceSupport));

const chairSquatStart=p([132,46],[130,75],[125,122],[149,92],[171,103],[128,157],[125,192],[149,196]);
const chairSquatDown=p([134,62],[128,87],[113,135],[149,103],[171,103],[139,157],[125,192],[149,196]);
const chairSquat=loop("Mini-Kniebeuge am Stuhl","rail",chairSquatStart,chairSquatDown,
  ["Stabil festhalten","Hüfte und Knie leicht beugen","Langsam hochdrücken"],
  ["Greif eine feste Lehne. Füße stehen sicher und flach.","Beug Hüfte und Knie ein kleines Stück. Halte die Knie in Richtung der Fußspitzen.","Drück dich langsam wieder hoch, ohne an der Lehne zu ziehen. Nur schmerzfreie Tiefe."],
  {equipmentPaths:stableRail});

const kneePushA=p([170,93],[153,121],[111,153],[154,157],[152,192],[74,191],[48,184],[37,183]);
const kneePushB=p([183,150],[164,164],[116,178],[132,180],[152,192],[74,191],[48,184],[37,183]);
const kneePushFarA=p([170,93],[148,122],[107,153],[149,157],[148,192],[69,191],[43,185],[35,183]);
const kneePushFarB=p([183,150],[160,166],[110,179],[128,180],[148,192],[69,191],[43,185],[35,183]);
const kneePush=loop("Liegestütz auf den Knien","mat",kneePushA,kneePushB,
  ["Hände und Knie aufsetzen","Brust kontrolliert senken","Wieder hochdrücken"],
  ["Leg für die Knie eine Matte unter. Kopf, Hüfte und Knie bilden eine Linie, die Hände stehen am Boden.","Beug die Ellenbogen und senk den Brustkorb zwischen die Hände. Knie bleiben auf der Matte.","Drück dich ruhig zurück. Lass die Hüfte nicht durchhängen."],
  both(kneePushFarA,kneePushFarB));

const bandLong=p([77,66],[79,94],[81,145],[111,112],[143,127],[127,157],[173,184],[184,171]);
const bandPull=p([77,66],[79,94],[81,145],[61,117],[96,120],[127,157],[173,184],[184,171]);
const bandLongFar=p([77,66],[76,96],[77,147],[108,114],[139,129],[123,159],[171,185],[182,171]);
const bandPullFar=p([77,66],[76,96],[77,147],[58,120],[92,121],[123,159],[171,185],[182,171]);
const bandRow=loop("Rudern mit Trainingsband im Sitzen","floor",bandLong,bandPull,
  ["Band um die Schuhsohlen","Ellenbogen dicht zurückziehen","Arme wieder nach vorn"],
  ["Sitz stabil. Prüf das Band auf Risse und lege es sicher um die Mitte der Schuhsohlen.","Zieh beide Ellenbogen dicht am Körper nach hinten. Oberkörper bleibt ruhig, Band nicht zur Gesichtshöhe ziehen.","Führ die Arme kontrolliert wieder voraus. Lass das Band nicht zurückschnellen."],
  both(bandLongFar,bandPullFar,{equipmentPaths:["M58 199v-48h49v48m-49-48h49"],dynamicLine:"shoes-to-hands"}));

const tandemStart=p([89,45],[86,75],[83,123],[108,98],[127,101],[90,155],[91,191],[111,196]);
const tandemMid=p([117,45],[114,75],[111,123],[135,98],[153,101],[119,156],[91,191],[111,196]);
const tandemEnd=p([145,45],[142,75],[139,123],[162,98],[181,101],[144,155],[135,190],[155,196]);
const tandemFarStart=p([89,45],[81,76],[78,124],[90,101],[104,124],[75,157],[69,191],[89,196]);
const tandemFarMid=p([117,45],[109,76],[106,124],[119,101],[132,124],[121,149],[113,188],[134,196]);
const tandemFarEnd=p([145,45],[138,76],[133,124],[148,101],[162,124],[135,154],[113,188],[134,196]);
const tandem=clip("Fersen-Zehen-Gang mit Stütze","floor",[tandemStart,tandemMid,tandemEnd],
  ["Neben fester Stütze beginnen","Ferse knapp vor die Zehen","Mit kleinem Schritt wechseln"],
  ["Geh an einer festen Stütze entlang. Stell dich gerade hin und blick nach vorn.","Setz die Ferse eines Fußes knapp vor die Zehen des anderen. Halte dich bei Bedarf fest.","Wiederhole mit dem anderen Fuß. Wenn du unsicher bist, setz die Füße etwas breiter."],
  {equipmentPaths:["M79 101h128m-118 2v92m106-92v92"],farPoses:[tandemFarStart,tandemFarMid,tandemFarEnd]});

export const remainingHomeTechniqueClips=Object.freeze({
  "bodyweight-04":closePush,
  "bodyweight-05":pike,
  "bodyweight-07":pauseSquat,
  "bodyweight-08":backLunge,
  "bodyweight-09":forwardLunge,
  "bodyweight-10":sideLunge,
  "bodyweight-11":splitSquat,
  "bodyweight-13":oneBridge,
  "bodyweight-15":calfOne,
  "bodyweight-17":sidePlank,
  "bodyweight-20":reverseCrunch,
  "bodyweight-21":curlUp,
  "bodyweight-24":wallSit,
  "bodyweight-25":superman,
  "bodyweight-26":yRaise,
  "bodyweight-27":bearCrawl,
  "bodyweight-28":hollow,
  "standing-hip":standingHip,
  "standing-extension":standingExtension,
  "balance-single":oneBalance,
  "mini-squat":chairSquat,
  "knee-push-up":kneePush,
  "seated-band-row":bandRow,
  "tandem-walk":tandem,
});
