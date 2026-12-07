// Original schematic keyframes: head, shoulder, hip, elbow, hand, knee, heel, toe.
// These show movement direction and points of support, not prescribed joint angles.
const edit=(pose,changes)=>pose.map((point,index)=>changes[index]??point);
const repeat=(start,middle,end=start)=>[start,middle,end];
const build=(slug,name,muscle,equipment,primary,secondary,scene,poses,labels,cues,drawing={})=>({
  exercise:{slug,name,category:"Zuhause",muscle,equipment,instructions:cues.slice(0,2).join(" "),cue:cues[2]},
  anatomy:{primary:primary.split(" "),secondary:secondary.split(" "),kind:"training"},
  clip:{title:name,scene,poses,labels,cues,prop:null,facing:"right",supportPose:null,...drawing},
});

const plank=[[193,98],[170,119],[117,139],[170,154],[176,193],[83,158],[49,179],[41,194]];
const plankFar=[[193,98],[165,114],[113,135],[158,150],[161,193],[83,151],[39,179],[31,194]];
const tap=build("home-plank-shoulder-tap","Schultertippen im hohen Stütz","Bauch und seitlicher Rumpf","Rutschfester Boden", "core sides","delts serratus glutes","floor",
  repeat(plank,edit(plank,{3:[150,138],4:[165,114]})),
  ["Hohen Stütz einnehmen","Gegenschulter berühren","Hand absetzen und wechseln"],
  ["Stütz dich mit den Händen unter den Schultern ab. Stell die Füße etwas breiter als hüftbreit auf.",
   "Lös eine Hand und tipp die gegenüberliegende Schulter an. Die andere Hand bleibt am Boden, das Becken dreht möglichst wenig.",
   "Setz die Hand kontrolliert ab und wechsel die Seite. Wenn du stark kippst, stell die Füße breiter oder übe auf den Knien."],
  {farPoses:repeat(plankFar,plankFar)});

const bridge=[[55,179],[78,184],[128,151],[98,185],[125,192],[160,137],[177,190],[194,193]];
const bridgeFar=edit(bridge,{1:[80,181],2:[128,146],4:[126,186],5:[155,135],6:[167,185],7:[183,189]});
const bridgeMarch=build("home-bridge-march","Beckenbrücke mit Wechselheben","Gesäß und Rumpf","Rutschfester Boden, optional Matte","glutes","hamstrings core sides","mat",
  repeat(bridge,edit(bridge,{5:[129,100],6:[165,110],7:[169,126]})),
  ["Brücke mit beiden Füßen halten","Einen Fuß anheben","Fuß absetzen und wechseln"],
  ["Leg dich auf den Rücken, stell beide Füße auf und heb das Becken in eine bequeme Brücke.",
   "Heb einen Fuß vom Boden und führ das Knie zur Hüfte, ohne dass dein Becken zur Seite sinkt oder sich verdreht.",
   "Setz den Fuß leise ab und wechsel. Nimm eine kleinere Bewegung oder bleib bei der beidbeinigen Brücke, wenn du die Höhe nicht halten kannst."],
  {facing:"up",farPoses:repeat(bridgeFar,bridgeFar)});

const adduction=[[52,174],[77,179],[126,180],[97,189],[112,192],[163,181],[206,187],[216,191]];
const adductionFar=[[52,174],[77,174],[126,175],[106,163],[131,185],[158,139],[150,187],[164,193]];
const sideAdduction=build("home-side-lying-adduction","Unteres Bein in Seitenlage heben","Innere Oberschenkel","Rutschfester Boden, optional Matte","adductors","core sides","mat",
  repeat(adduction,edit(adduction,{5:[163,166],6:[203,153],7:[215,156]})),
  ["Unteres Bein lang ablegen","Unteres Bein leicht heben","Langsam senken und wechseln"],
  ["Leg dich auf die Seite und stütz den Kopf bequem ab. Stell den oberen Fuß vor dem unteren Bein auf, das untere Bein bleibt lang.",
   "Heb das untere Bein wenige Zentimeter an. Die Hüften bleiben übereinander und das Bein zeigt weiter nach vorn.",
   "Senk das Bein langsam ab und wechsel die Seite. Heb nur so hoch, wie du das Becken ruhig halten kannst."],
  {farPoses:repeat(adductionFar,adductionFar)});

const step=[[108,31],[104,59],[105,106],[135,81],[153,90],[107,135],[97,165],[116,168]];
const stepFar=[[108,31],[112,59],[113,106],[86,85],[70,92],[140,137],[151,169],[161,173]];
const stepDown=build("home-lateral-step-down","Seitliches Absenken von der Stufe","Vordere Oberschenkel und Gesäß","Niedrige feste Stufe, bei Bedarf seitliches Geländer","quads glutes","abductors calves core","floor",
  repeat(step,edit(step,{0:[108,49],1:[104,77],2:[110,124],3:[135,94],4:[154,99],5:[113,146]})),
  ["Ganz auf die Stufe stellen","Freie Ferse zum Boden führen","Aus dem Standbein hochdrücken"],
  ["Stell dich seitlich an den Rand einer niedrigen, festen Stufe. Der ganze Standfuß bleibt oben, das andere Bein hängt frei.",
   "Beug das Standbein und tipp mit der freien Ferse leicht auf den Boden. Das Standknie folgt den Zehen und der Fuß oben bleibt belastet.",
   "Drück dich mit dem Standbein hoch, ohne vom unteren Fuß abzuspringen. Beginne niedrig und nutze bei Bedarf ein festes Geländer."],
  {facing:"front",equipmentPaths:["M29 197V171H127V197"],farPoses:repeat(stepFar,edit(stepFar,{0:[108,49],1:[112,77],2:[118,124],3:[86,99],4:[70,101],5:[145,156],6:[157,194],7:[168,189]}))});

const hinge=[[145,41],[140,70],[131,115],[148,105],[160,128],[132,153],[128,191],[148,195]];
const hingeFar=edit(hinge,{1:[136,67],2:[126,113],3:[152,96],4:[169,107],5:[109,149],6:[100,183],7:[110,185]});
const singleHinge=build("home-supported-single-leg-hinge","Standwaage mit Wandstütze","Gesäß und hintere Oberschenkel","Feste Wand","glutes hamstrings","core abductors","floor",
  repeat(hinge,edit(hinge,{0:[183,98],1:[167,117],2:[117,126],3:[157,148],4:[157,176],5:[133,151]})),
  ["Ein Bein belasten","Hüfte zurückschieben","Aufrichten und Seite wechseln"],
  ["Stell dich vor eine feste Wand und leg die Fingerspitzen leicht an. Belast ein Bein mit leicht gebeugtem Knie und löse den anderen Fuß.",
   "Schieb die Hüfte nach hinten. Dein Oberkörper neigt sich nach vorn, während das freie Bein nach hinten geht. Beide Beckenseiten bleiben auf gleicher Höhe.",
   "Komm aus der Hüfte zurück in den Stand. Halt die Bewegung kleiner, falls du das Gleichgewicht verlierst oder das Becken aufdrehst."],
  {equipmentPaths:["M211 31v167m3-145 10-7m-10 33 10-7m-10 33 10-7m-10 33 10-7"],farPoses:repeat(edit(hingeFar,{3:[173,77],4:[211,109]}),edit(hingeFar,{0:[183,98],1:[163,114],2:[112,125],3:[184,103],4:[211,109],5:[78,130],6:[43,131],7:[40,147]}))});

export const arenaHomeFreshMoves=[tap,bridgeMarch,sideAdduction,stepDown,singleHinge];
