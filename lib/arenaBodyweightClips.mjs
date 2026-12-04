const clip = (title,scene,start,end,labels,cues,equipmentPaths) => ({
  title,scene,poses:[start,end,start],labels,cues,facing:"right",prop:null,supportPose:null,equipmentPaths,
});
const floorHigh=[[176,120],[159,135],[120,150],[164,164],[167,195],[83,168],[49,182],[57,195]];
const floorLow=[[190,163],[171,171],[130,174],[151,158],[167,195],[88,177],[49,182],[57,195]];
const highIncline=[[177,84],[161,99],[128,132],[171,125],[183,147],[91,161],[58,185],[66,195]];
const lowIncline=[[188,122],[172,136],[132,149],[159,123],[183,147],[91,169],[58,185],[66,195]];
const plank=[[173,146],[156,158],[118,164],[156,194],[182,194],[84,171],[48,183],[55,195]];
const kneePlank=[[173,146],[156,158],[119,169],[156,194],[182,194],[85,194],[54,182],[48,190]];
const straightCalf=[[126,45],[122,73],[122,124],[129,101],[130,126],[124,157],[118,190],[143,194]];
const highCalf=[[132,34],[128,62],[128,113],[135,90],[136,115],[130,146],[126,175],[143,194]];

export const bodyweightTechniqueClips = Object.freeze({
  "bodyweight-02":clip("Erhöhte Liegestütze","floor",highIncline,lowIncline,
    ["Auf der Erhöhung abstützen","Brustkorb senken","Wegdrücken"],
    ["Hände auf eine feste Erhöhung setzen. Füße zurückstellen, Rumpf anspannen.","Ellenbogen beugen. Der Körper bleibt möglichst in einer Linie.","Drück dich zurück, ohne die Hüfte hängen zu lassen."],
    ["M177 150H229M180 154V197M222 154V197"]),
  "bodyweight-03":clip("Liegestütze","floor",floorHigh,floorLow,
    ["Hoher Stütz","Brustkorb absenken","Wieder hochdrücken"],
    ["Stell Hände und Zehen auf und richte Kopf, Hüfte und Beine aneinander aus.","Beuge die Ellenbogen und senke den Brustkorb zwischen die Hände.","Drück dich zurück, ohne die Hüfte durchhängen zu lassen."]),
  "bodyweight-14":clip("Wadenheben stehend","floor",straightCalf,highCalf,
    ["Füße flach","Fersen anheben","Kontrolliert senken"],
    ["Stell beide Füße flach auf einer festen Fläche ab.","Drück dich gleichmäßig über beide Fußballen hoch.","Senke die Fersen langsam. Du kannst dich leicht abstützen."]),
  "bodyweight-16": {title:"Unterarmstütz",scene:"mat",poses:[kneePlank,plank,kneePlank],
    labels:["Knie absetzen","Stütz halten","Knie wieder absetzen"],
    cues:["Setz die Ellenbogen unter die Schultern. Beginne mit den Knien am Boden.","Stell die Zehen auf. Halt den Rumpf ruhig und atme weiter.","Setz die Knie ab, bevor du die stabile Haltung verlierst."],
    facing:"right",prop:null,supportPose:null},
});
