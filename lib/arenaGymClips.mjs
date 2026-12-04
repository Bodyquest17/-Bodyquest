const clip = (title,scene,start,end,labels,cues,options={})=>({
  title,scene,poses:[start,end,start],labels,cues,facing:"right",prop:null,supportPose:null,...options,
});
const gobletStart=[[137,45],[132,74],[126,122],[150,105],[151,78],[129,156],[126,189],[149,192]];
const gobletBottom=[[145,69],[135,93],[105,133],[154,122],[159,98],[147,149],[126,189],[149,192]];
const hingeStart=[[135,45],[130,74],[125,122],[131,101],[135,135],[127,157],[125,189],[149,192]];
const hingeEnd=[[166,87],[153,110],[95,128],[150,141],[148,165],[128,157],[125,189],[149,192]];
const pressStart=[[62,179],[89,181],[131,183],[100,191],[104,165],[159,143],[184,190],[202,194]];
const pressEnd=[[62,179],[89,181],[131,183],[98,150],[99,123],[159,143],[184,190],[202,194]];
const hammerStart=[[121,44],[117,72],[117,123],[119,101],[122,134],[121,158],[117,189],[139,193]];
const hammerTop=[[121,44],[117,72],[117,123],[119,101],[133,75],[121,158],[117,189],[139,193]];
export const gymTechniqueClips = Object.freeze({
  "gym-24":clip("Goblet Squat","floor",gobletStart,gobletBottom,
    ["Hantel vor der Brust","Knie und Hüfte beugen","Aufrichten"],
    ["Halte eine leichte Kurzhantel dicht vor der Brust, Füße stabil aufstellen.","Beuge die Knie und schieb die Hüfte etwas nach hinten. Die Hantel bleibt vor dem Körper.","Drück dich über beide Füße zurück in den Stand."],{prop:"goblet"}),
  "gym-26":clip("Rumänisches Kreuzheben mit Kurzhanteln","floor",hingeStart,hingeEnd,
    ["Stabil stehen","Hüfte zurückschieben","Aufrichten"],
    ["Halte die Gewichte nah an den Vorderseiten der Oberschenkel. Knie leicht beugen.","Schieb die Hüfte nach hinten und führ die Gewichte nah an den Beinen abwärts.","Richte dich aus der Hüfte auf. Die Bewegung muss nicht bis zum Boden reichen."],{prop:"dumbbell"}),
  "floor-press":clip("Kurzhantel-Floor-Press","mat",pressStart,pressEnd,
    ["Oberarme am Boden","Über die Brust drücken","Kontrolliert zurück"],
    ["Leg dich auf den Rücken und stell die Füße auf. Halte die Gewichte stabil über den Unterarmen.","Drück die Gewichte kontrolliert hoch, ohne die Schultern hochzuziehen.","Senke bis die Oberarme den Boden leicht berühren. Nicht abfedern."],{prop:"dumbbell"}),
  "gym-16":clip("Hammercurls","floor",hammerStart,hammerTop,
    ["Neutral greifen","Ellbogen beugen","Gewicht senken"],
    ["Halte die Kurzhanteln seitlich. Die Daumen zeigen nach vorn.","Beug die Ellbogen, ohne den Unterarm einzudrehen oder den Oberarm nach vorn zu schieben.","Senke die Hanteln ruhig. Lehn dich dabei nicht zurück."],{prop:"hammer"}),
});
