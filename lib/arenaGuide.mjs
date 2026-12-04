const move = (slug, name, category, muscle, equipment, instructions, cue) => ({
  slug, name, category, muscle, equipment, instructions, cue,
});

export const arenaGuide = [
  move("chair-stand","Aufstehen vom Stuhl","Zuhause","Beine und Gesäß","Stabiler Stuhl","Setz dich auf die vordere Hälfte, stell die Füße unter die Knie und steh ruhig auf. Setz dich kontrolliert wieder hin.","Stell den Stuhl gegen eine Wand und vermeide Schwung."),
  move("standing-hip","Bein seitlich heben","Zuhause","Seitliches Gesäß","Stuhl oder Wand","Halte dich leicht fest. Heb das gestreckte Bein sanft zur Seite und senke es langsam.","Becken gerade lassen und die Fußspitze nach vorn richten."),
  move("standing-extension","Bein rückwärts heben","Zuhause","Gesäß","Stuhl oder Wand","Stell dich aufrecht hin und führ ein Bein ein kleines Stück gerade nach hinten. Wechsle die Seite.","Nicht ins Hohlkreuz ausweichen."),
  move("supported-heel","Wadenheben mit Stütze","Zuhause","Waden","Stuhl oder Wand","Drück dich langsam über beide Fußballen hoch und senke die Fersen wieder kontrolliert.","Halt nur so viel fest, wie du für sicheres Gleichgewicht brauchst."),
  move("balance-single","Einbeinstand mit Stütze","Zuhause","Gleichgewicht","Stabile Lehne","Heb einen Fuß knapp vom Boden ab. Setz ihn ab, sobald du dich unsicher fühlst, und wechsle dann die Seite.","Auf rutschfestem Boden neben einer festen Stütze üben."),
  move("mini-squat","Mini-Kniebeuge am Stuhl","Zuhause","Beine und Gesäß","Stabile Lehne","Beuge Hüfte und Knie nur leicht, während du dich am Stuhl stabilisierst. Drück dich langsam wieder hoch.","Nur so tief, wie du sicher und beschwerdefrei bleibst."),
  move("biceps-water","Bizepscurl mit Wasserflaschen","Zuhause","Bizeps","Zwei leichte Flaschen","Halte die Flaschen seitlich am Körper und beuge die Ellbogen. Lass die Flaschen langsam wieder sinken.","Oberarme nah am Körper lassen und nicht aus dem Rücken schwingen."),
  move("floor-press","Kurzhantel-Floor-Press","Gym","Brust und Trizeps","Kurzhanteln","Leg dich auf den Rücken und stell die Füße auf. Drücke die Hanteln über die Brust und senke die Oberarme, bis sie leicht den Boden berühren.","Leicht beginnen, nicht abfedern und die Handgelenke neutral halten."),
  move("neutral-pull","Latzug im Neutralgriff","Gym","Rücken und Bizeps","Kabelzug mit Parallelgriff","Setz dich stabil hin, zieh den Griff vor dem Kopf Richtung Brust und lass ihn langsam zurückgleiten.","Nicht mit Schwung ziehen und nicht hinter den Kopf führen."),
  move("cable-row-single","Einarmiges Rudern am Kabel","Gym","Rücken","Kabelzug mit Einzelgriff","Fixiere den Oberkörper und zieh den Ellbogen dicht neben der Hüfte nach hinten. Führ den Griff kontrolliert zurück.","Rumpf zum Kabel ausgerichtet halten, nicht mitdrehen."),
  move("cable-lateral","Einarmiges Seitheben am Kabel","Gym","Seitliche Schulter","Kabelzug mit Einzelgriff","Heb den Arm mit leicht gebeugtem Ellbogen seitlich an und lass ihn kontrolliert sinken.","Mit leichtem Gewicht und ohne Schulterhochziehen beginnen."),
  move("cable-hammer","Hammercurls am Seilzug","Gym","Bizeps und Unterarme","Kabelzug mit Seil","Halte beide Seilenden mit neutralen Handgelenken und beuge die Ellbogen. Senke das Seil langsam wieder.","Rumpf stabil halten; nicht nach hinten lehnen."),
  move("leg-abduction","Hüftabduktion an der Maschine","Gym","Seitliches Gesäß","Abduktorenmaschine","Stell Sitz und Polster passend ein und führ die Knie nach außen. Kehre langsam in die Startposition zurück.","Wähle einen angenehmen Bewegungsbereich, ohne die Gewichte fallen zu lassen."),
  move("face-scart","Schulterblattheben an der Wand","Mobilität","Schultergürtel","Wand","Stütze die Unterarme an der Wand ab und schiebe sie langsam ein Stück nach oben. Lass sie wieder sinken.","Rippen nicht nach vorn schieben; bei Schulterbeschwerden nicht erzwingen."),
  move("turn-chair","Oberkörperrotation im Sitzen","Mobilität","Brustwirbelsäule","Stabiler Stuhl","Setz dich aufrecht hin, verschränk locker die Arme und dreh den Oberkörper sanft nach links und rechts.","Hüfte bleibt ruhig; keine ruckartigen Bewegungen."),
  move("wall-calf","Wadendehnung an der Wand","Mobilität","Waden","Wand","Stütz dich an der Wand ab. Setz einen Fuß zurück und halte seine Ferse am Boden. Wechsle die Seite.","Nur bis zu einem leichten Zug dehnen, nicht wippen."),
  move("ankle-circle","Fußkreisen im Sitzen","Mobilität","Sprunggelenke","Stuhl","Heb einen Fuß leicht an und mach kleine langsame Kreise in beide Richtungen. Wechsle den Fuß.","Den Umfang nur so groß wählen, wie er angenehm bleibt."),
  move("arm-reach","Seitliches Strecken im Sitzen","Mobilität","Seitlicher Rumpf","Stabiler Stuhl","Setz dich aufrecht und führe einen Arm seitlich nach oben. Neige den Oberkörper ein wenig zur anderen Seite.","Beide Sitzbeinhöcker auf dem Stuhl lassen und ruhig atmen."),
  move("hip-hinge-wall","Hüftknick an der Wand","Mobilität","Hüfte und hintere Kette","Wand","Stell dich mit etwas Abstand rückwärts zur Wand. Schiebe das Gesäß nach hinten, bis du die Wand leicht berührst.","Die Knie bleiben weich, der Rücken bleibt ruhig."),
  move("easy-walk","Zügiges Gehen","Cardio","Ausdauer","Bequeme Schuhe","Geh erst locker und steigere auf ein Tempo, bei dem du noch in ganzen Sätzen sprechen kannst.","Wähle eine ebene, sichere Strecke und starte ruhig."),
  move("stationary-bike","Locker Rad fahren","Cardio","Ausdauer und Beine","Ergometer","Stell den Sattel passend ein und tritt mit leichtem Widerstand gleichmäßig.","Beginne locker; die Knie nicht am tiefsten Pedalpunkt durchdrücken."),
  move("low-step-touch","Seitwärtsschritte ohne Sprung","Cardio","Ausdauer und Beine","Freie Fläche","Geh einen Schritt seitwärts, tippe mit dem zweiten Fuß daneben und wechsle die Richtung.","Kleine, kontrollierte Schritte reichen; kein Sprung nötig."),
  move("elliptical","Crosstrainer locker","Cardio","Ausdauer","Crosstrainer","Steig sicher auf, halte dich zunächst an den Griffen fest und finde langsam einen gleichmäßigen Tritt.","Widerstand niedrig halten, bis du die Bewegung sicher beherrschst."),
  move("stairs","Treppensteigen mit Geländer","Cardio","Ausdauer und Beine","Stabile Treppe","Steige in ruhigem Tempo eine kurze Treppe hinauf. Nutze das Geländer und geh kontrolliert zurück.","Nicht eilen und keine Stufen überspringen."),
];

const clean = value => String(value).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu,"").trim();

export function findArenaGuide(category, query) {
  const categories = { bodyweight:["Zuhause"], gym:["Gym"], quick:["Zuhause","Cardio"], recovery:["Mobilität"], cardio:["Cardio"] };
  const filter = categories[category];
  const words = clean(query).split(/\s+/).filter(Boolean);
  return arenaGuide.filter(item => (!filter || filter.includes(item.category)) &&
    words.every(word => clean(`${item.name} ${item.muscle} ${item.equipment} ${item.category}`).includes(word)));
}
