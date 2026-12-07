export const routinePlaces = { all:"Überall", home:"Zuhause", gym:"Gym", calisthenics:"Calisthenics" };
export const routineGoals = { all:"Alle Ziele", full:"Ganzkörper", upper:"Oberkörper", lower:"Unterkörper", core:"Rumpf & Stabilität", cardio:"Ausdauer", easy:"Leichter Wiedereinstieg" };
export const routineEquipment = { all:"Alle Geräte", none:"Ohne Trainingsgeräte", dumbbells:"Kurzhanteln", machines:"Studio-Maschinen", cable:"Seilzug", barbell:"Langhantel" };
export const routineDifficulties = Object.freeze({ 1:"Anfänger", 2:"Mittel", 3:"Fortgeschritten", 4:"Schwer", 5:"Sehr schwer" });
export const routineTimes = { all:"Beliebig", 15:"Bis ca. 15 Min.", 25:"Bis ca. 25 Min.", 35:"Bis ca. 35 Min." };

const legacyDifficulty = { Einstieg:1, Sanft:1, "Basis bekannt":2, "Technik sicher":3 };
const routine = (id,label,place,goal,level,minutes,equipment,gear,description,slugs,difficulty=legacyDifficulty[level]) =>
  ({id,label,place,goal,level,difficulty,minutes,equipment,gear,description,slugs});
const newRoutine = (id,label,place,goal,difficulty,minutes,equipment,gear,description,slugs) =>
  routine(id,label,place,goal,difficulty===1?"Einstieg":routineDifficulties[difficulty],minutes,equipment,gear,description,slugs,difficulty);

export const arenaRoutines = [
  routine("home-start","Ganzkörper zu Hause","home","full","Basis bekannt",[15,25],["none"],"Feste Wand, optional Matte","Beine, Brust und Rumpf; mit einem lockeren Einstieg vorab.",["bodyweight-30","bodyweight-06","bodyweight-01","bodyweight-18"]),
  routine("home-easy","Ruhiger Wiedereinstieg","home","easy","Sanft",[10,15],["none"],"Freie Fläche, optional Matte","Leichte Bewegung mit Fokus auf Kontrolle, ohne Tempo-Vorgabe. Starte mit kleinem Bewegungsradius.",["bodyweight-30","bodyweight-12","bodyweight-19"]),
  routine("gym-upper","Gym: Oberkörper","gym","upper","Basis bekannt",[15,25],["machines","cable"],"Brustpresse, Sitzrudern, Latzug","Drücken und Ziehen in einer kompakten Einheit.",["gym-01","gym-07","gym-06"]),
  routine("gym-lower","Gym: Unterkörper","gym","lower","Basis bekannt",[20,30],["machines"],"Beinpresse, Beinbeuger, Hip-Thrust- und Wadenmaschine","Beine, Gesäß und Waden ohne Langhantel.",["gym-20","gym-22","gym-27","gym-28"]),
  routine("home-express","Express: Beine & Brust","home","full","Einstieg",[8,15],["none"],"Feste Wand","Zwei Bewegungen für wenig Zeit: ruhige Kniebeuge und Drücken an der Wand. Die Pausen bleiben freiwillig länger.",["bodyweight-07","bodyweight-01"]),
  routine("home-upper","Zuhause: Oberkörper & Haltung","home","upper","Basis bekannt",[15,25],["none"],"Feste Arbeitsplatte oder Bank, optional Matte","Erhöhtes Drücken, Schulterblattkontrolle und Rumpfspannung. Kein Hantelersatz für schweres Ziehen.",["bodyweight-02","bodyweight-26","bodyweight-16"]),
  routine("home-legs","Zuhause: Beine & Balance","home","lower","Basis bekannt",[20,30],["none"],"Feste Stufe, bei Bedarf Wand als Stütze","Einbeinige Kontrolle mit Rückwärts-Ausfallschritten und Step-ups, danach Wadenheben. Ruhig arbeiten, bei Bedarf festhalten.",["bodyweight-08","bodyweight-23","bodyweight-14"]),
  routine("home-core","Zuhause: Rumpf ohne Schwung","home","core","Basis bekannt",[15,25],["none"],"Freie Fläche, optional Matte","Drei unterschiedliche Richtungen der Rumpfkontrolle: diagonal, seitlich und nach vorn. Kürzere Haltezeiten sind okay.",["bodyweight-19","bodyweight-17","bodyweight-16"]),
  routine("home-low-impact","Zuhause: Cardio ohne Sprünge","home","cardio","Einstieg",[10,15],["none"],"Freie, rutschfeste Fläche","Auf der Stelle marschieren und seitlich treten. Ohne Sprünge und ohne Tempo-Ziel; bleib im Gesprächstempo.",["bodyweight-30","bodyweight-29"]),
  routine("home-legs-static","Zuhause: Beine mit Haltefokus","home","lower","Basis bekannt",[12,20],["none"],"Feste Wand, optional Matte","Kniebeuge mit kurzer Pause, Brücke und Wandsitz. Wähle eine bequeme Tiefe; halte nur solange du gleichmäßig atmest.",["bodyweight-07","bodyweight-12","bodyweight-24"]),
  routine("gym-full-machines","Gym: Ganzkörper an Maschinen","gym","full","Einstieg",[20,30],["machines","cable"],"Beinpresse, Brustpresse und Sitzrudern","Drei Grundbewegungen. Lass dir bei Bedarf Sitz, Anschläge und Startgewicht zeigen.",["gym-20","gym-01","gym-07"]),
  routine("gym-full-dumbbell","Gym: Ganzkörper mit Kurzhanteln","gym","full","Technik sicher",[25,35],["dumbbells"],"Kurzhanteln und verstellbare Schrägbank","Kniebeugen, Drücken und Ziehen mit freien Gewichten. Starte leicht und lass Wiederholungen in Reserve.",["gym-24","gym-03","gym-09"]),
  routine("gym-push-free","Gym: Drucktag mit Kurzhanteln","gym","upper","Technik sicher",[25,35],["dumbbells"],"Kurzhanteln und verstellbare Schrägbank","Brust und Schultern mit schrägem Drücken, Schulterdrücken und leichtem Seitheben.",["gym-03","gym-12","gym-13"]),
  routine("gym-pull-cable","Gym: Zugtag am Seilzug","gym","upper","Basis bekannt",[20,30],["cable"],"Latzug, Sitzrudern und Seilgriff","Ziehe vertikal und horizontal; Face Pulls ergänzen den hinteren Schultergürtel. Keine ruckartigen Wiederholungen.",["gym-06","gym-07","gym-10"]),
  routine("gym-legs-posterior","Gym: Gesäß & Beinrückseite","gym","lower","Basis bekannt",[15,25],["machines"],"Hip-Thrust- und Beinbeugermaschine","Kurzer Fokus auf Hüftstreckung und Kniebeugung. Lass die Maschine unterstützen, statt die Wiederholung zu erzwingen.",["gym-27","gym-22"]),
  routine("gym-core-cable","Gym: Stabilität am Seilzug","gym","core","Technik sicher",[12,20],["cable"],"Seilzug mit Einzelgriff und Seil","Anti-Rotation und kontrollierte Rumpfbeugung. Fang mit geringem Widerstand an und atme weiter.",["gym-30","gym-29"]),
  routine("gym-arm-dumbbell","Gym: Kurzhantel-Arme kompakt","gym","upper","Basis bekannt",[10,15],["dumbbells"],"Kurzhanteln","Bizeps und Trizeps kurz und gezielt: Hammercurls plus Überkopfstrecken. Nur schmerzfreie Schulterpositionen wählen.",["gym-16","gym-19"]),
  routine("home-glute-core","Zuhause: Gesäß & Rumpf für den Einstieg","home","core","Einstieg",[10,15],["none"],"Freie Fläche, optional Matte","Brücke, Dead Bug und ruhige Rumpfkontrolle. Beginne mit einem Satz je Übung. Für mehr Umfang erst einen zweiten Satz ergänzen.",["bodyweight-12","bodyweight-18","bodyweight-21"]),
  routine("home-legs-foundation","Zuhause: Unterkörper ohne Sprünge","home","lower","Einstieg",[12,20],["none"],"Freie Fläche, feste Wand zum Abstützen","Kniebeuge, Brücke und Wadenheben: drei Grundbewegungen in ruhigem Tempo. Für den Einstieg reicht ein Satz je Übung.",["bodyweight-06","bodyweight-12","bodyweight-14"]),
  routine("gym-upper-start","Gym: Oberkörper an Maschinen für den Einstieg","gym","upper","Einstieg",[15,25],["machines"],"Brustpresse, brustgestützte Rudermaschine","Drücken und Ziehen mit abgestütztem Oberkörper. Sitzeinstellung zeigen lassen und mit leichtem Widerstand beginnen.",["gym-01","gym-08"]),
  // Zuhause: immer mit stabiler Auflage, wenn für eine Bewegung erforderlich.
  newRoutine("home-wall-control","Zuhause: Abstützen & Stabilität","home","easy",1,[8,15],["none"],"Feste Wand und rutschfeste Matte","Starte mit Wandliegestützen, Wadenheben und Bird Dog. Kleine Bewegungen und längere Pausen sind in Ordnung.",["bodyweight-01","bodyweight-14","bodyweight-19"]),
  newRoutine("home-side-steps","Zuhause: Seitliche Kraft & Balance","home","lower",2,[15,25],["none"],"Freie rutschfeste Fläche, feste Wand zum Abstützen","Seitliche Ausfallschritte mit kontrollierter Beinarbeit kombinieren. Die Schrittlänge lieber klein halten als seitlich abkippen.",["bodyweight-10","bodyweight-11","bodyweight-14"]),
  newRoutine("home-push-foundation","Zuhause: Druckkraft an Wand und Bank","home","upper",1,[10,20],["none"],"Feste Wand, kippsichere hohe Bank oder Arbeitsplatte, optional Matte","Beginne an der Wand. Die erhöhte Variante nur ergänzen, wenn du den Rumpf sicher stabil hältst; ansonsten bleib an der Wand.",["bodyweight-01","bodyweight-02","bodyweight-26"]),
  newRoutine("home-core-crosswise","Zuhause: Diagonale Rumpfkontrolle","home","core",2,[12,20],["none"],"Rutschfeste Matte","Bird Dog, Dead Bug und Seitstütz verbinden Arm- und Beinarbeit. Wähle kurze Stützphasen und atme weiter.",["bodyweight-19","bodyweight-18","bodyweight-17"]),
  newRoutine("home-quiet-conditioning","Zuhause: Leises Konditionstraining","home","cardio",2,[15,25],["none"],"Freie rutschfeste Fläche und Matte","Marschieren, seitlich treten und langsame Mountain Climbers verbinden. Ohne Sprünge, mit Pausen im Gesprächstempo.",["bodyweight-30","bodyweight-29","bodyweight-22"]),
  newRoutine("home-legs-unilateral","Zuhause: Einbeinige Beinkraft","home","lower",3,[18,28],["none"],"Matte, Wand zum Abstützen und freie Fläche","Rückwärts-Ausfallschritte, einbeinige Brücke und Wadenheben auf einem Bein. Seiten gleichmäßig trainieren und bei Bedarf abstützen.",["bodyweight-08","bodyweight-13","bodyweight-15"]),
  newRoutine("home-shoulder-core","Zuhause: Schultern & Rumpf im Stütz","home","upper",3,[18,28],["none"],"Freie rutschfeste Fläche und Matte","Pike Push-ups, Y-Heben und Unterarmstütz kombinieren. Pike nur mit kleinem kontrolliertem Bewegungsradius, Kopf nicht absetzen.",["bodyweight-05","bodyweight-26","bodyweight-16"]),
  newRoutine("home-controlled-strength","Zuhause: Langsamer Ganzkörper-Krafttag","home","full",4,[22,32],["none"],"Freie Fläche und rutschfeste Matte","Split Squats, Liegestütze und Bird Dog ohne Schwung. Verlangsame die Abwärtsbewegung, aber lasse Wiederholungen in Reserve.",["bodyweight-11","bodyweight-03","bodyweight-19"]),
  newRoutine("home-deep-stability","Zuhause: Rumpfspannung unter Bewegung","home","core",4,[20,30],["none"],"Freie Fläche und rutschfeste Matte","Hollow Hold, Seitstütz und langsam geführte Mountain Climbers. Wähle kürzere Hebel oder beende den Satz, sobald die Position nachlässt.",["bodyweight-28","bodyweight-17","bodyweight-22"]),
  newRoutine("home-floor-strength-plus","Zuhause: Anspruchsvolle Bodenkraft","home","full",5,[28,35],["none"],"Freie Fläche und rutschfeste Matte","Verbindet kontrolliertes Drücken, einbeinige Hüftarbeit und kurze Crawls. Nur bei sicherer Technik aller drei Bewegungen, mit ausreichend Satzpausen.",["bodyweight-03","bodyweight-13","bodyweight-27"]),

  // Gym: Schwierigkeit beschreibt Technik und Umfang, kein dauerhaftes Gewichtsziel.
  newRoutine("gym-machines-lower-intro","Gym: Unterkörper an zwei Maschinen","gym","lower",1,[15,25],["machines"],"Beinpresse und sitzender Beinbeuger","Lass Sitze und Anschläge einstellen. Starte mit leichtem Widerstand und einem bequemen Bewegungsumfang.",["gym-20","gym-22"]),
  newRoutine("gym-supported-reset","Gym: Geführter Wiedereinstieg","gym","easy",1,[15,25],["machines"],"Brustpresse, brustgestützte Rudermaschine und Wadenmaschine","Drei ruhige Grundbewegungen. Wähle einen Widerstand, mit dem sich jede Wiederholung gleichmäßig anfühlt.",["gym-01","gym-08","gym-28"]),
  newRoutine("gym-shoulder-rear","Gym: Schultern und oberer Rücken","gym","upper",2,[20,30],["machines","cable","dumbbells"],"Schulterpresse, Reverse Butterfly, Seilzug und leichte Kurzhanteln","Kombiniere geführtes Drücken, kontrollierte Zugvarianten und Seitheben. Lasse die Schultern nicht zu den Ohren hochziehen.",["gym-11","gym-14","gym-10","gym-13"]),
  newRoutine("gym-knee-calf-focus","Gym: Vorderseite der Beine & Waden","gym","lower",2,[18,28],["machines"],"Beinpresse, Beinstrecker und Wadenmaschine","Geführtes Beugen und Strecken mit gezielter Wadenarbeit. Vermeide abruptes Durchdrücken der Gelenke am Bewegungsende.",["gym-20","gym-21","gym-28"]),
  newRoutine("gym-back-width-depth","Gym: Rücken mit vertikalem und horizontalem Zug","gym","upper",3,[20,30],["cable","dumbbells","machines"],"Latzug, brustgestützte Rudermaschine, Kurzhantel und feste Bank","Drei Zugrichtungen ohne Schwung. Beim einarmigen Rudern den Rumpf ruhig halten und beide Seiten gleichmäßig belasten.",["gym-06","gym-08","gym-09"]),
  newRoutine("gym-cable-chest-arms","Gym: Brust & Arme am Seilzug","gym","upper",3,[20,30],["cable"],"Doppelter Seilzug mit Einzelgriffen und Trizepsgriff","Kabel-Flys und zwei Armbewegungen ergänzen sich. Bewegungsumfang und Widerstand so wählen, dass die Schulter entspannt bleibt.",["gym-05","gym-17","gym-18"]),
  newRoutine("gym-leg-hip-hinge","Gym: Hüftbeuge & Beinrückseite","gym","lower",4,[25,35],["barbell","machines"],"Langhantel, sicherer freier Platz, liegender Beinbeuger und Hip-Thrust-Maschine","Hüftbeuge und Kniebeugung getrennt trainieren. Langhantelsatz nur bei sicherer Technik; Griff und Tiefe der eigenen Kontrolle anpassen.",["gym-26","gym-23","gym-27"]),
  newRoutine("gym-upper-free-cable","Gym: Freier Oberkörper- und Zugmix","gym","upper",4,[25,35],["dumbbells","cable"],"Kurzhanteln, Schrägbank, Latzug und Seilzug","Freies Drücken und Ziehen mit zwei geführten Zugrichtungen kombinieren. Für jedes Gerät den Widerstand getrennt wählen.",["gym-03","gym-09","gym-06","gym-10"]),
  newRoutine("gym-strength-three-patterns","Gym: Drei anspruchsvolle Kraftmuster","gym","full",5,[28,35],["barbell","dumbbells"],"Kniebeugerack mit passenden Sicherungen, Langhantel, Kurzhantel und feste Bank","Kniebeuge, Hüftbeuge und Rudern verbinden. Nur bei sicherer Technik, ohne Maximalversuche. Bei nachlassender Form Satz beenden und länger pausieren.",["gym-25","gym-26","gym-09"]),
  newRoutine("gym-heavy-push-pull-control","Gym: Anspruchsvoller Oberkörper mit Langhantel","gym","upper",5,[28,35],["barbell","dumbbells","cable"],"Bankdrückrack mit korrekt eingestellten Sicherungen oder eingewiesener Sicherungsperson, Kurzhanteln und Seilzug","Bankdrücken, Schulterdrücken und Rudern mit sauberen Wiederholungen. Kraft in Reserve lassen und keine erzwungenen Wiederholungen.",["gym-02","gym-12","gym-07"]),

  // Calisthenics: kontrollierte Eigengewichtsvarianten aus dem vorhandenen
  // Workout-Katalog, ohne unbestätigte Reck-/Dip-Übungs-IDs.
  newRoutine("calisthenics-first-positions","Calisthenics: Grundpositionen lernen","calisthenics","full",1,[10,18],["none"],"Feste Wand und rutschfeste Matte","Wandliegestütz, Bird Dog und ruhige Kniebeuge mit Pause. Bewegungen erst kennenlernen, dann den Umfang langsam steigern.",["bodyweight-01","bodyweight-19","bodyweight-07"]),
  newRoutine("calisthenics-floor-core-easy","Calisthenics: Stabile Mitte für den Einstieg","calisthenics","core",1,[10,18],["none"],"Rutschfeste Matte","Brücke, Dead Bug und ein kurzer Unterarmstütz. Kürzere Stützphasen und ruhiges Atmen gehen vor Wiederholungszahlen.",["bodyweight-12","bodyweight-18","bodyweight-16"]),
  newRoutine("calisthenics-easy-stand","Calisthenics: Sanfter Start im Stand","calisthenics","easy",1,[10,18],["none"],"Freie Fläche und feste Wand","Gehe auf der Stelle, übe gestütztes seitliches Beugen und Drücken an der Wand. Nur so tief, wie sich die Bewegung gleichmäßig anfühlt.",["bodyweight-30","bodyweight-10","bodyweight-01"]),
  newRoutine("calisthenics-incline-shoulders","Calisthenics: Erhöhter Druck & Schulterblattarbeit","calisthenics","upper",2,[15,23],["none"],"Kippsichere Bank oder Arbeitsplatte und Matte","Erhöhte Liegestütze und kontrolliertes Y-Heben. Verwende eine ausreichend hohe Auflage und halte den Nacken lang.",["bodyweight-02","bodyweight-26"]),
  newRoutine("calisthenics-base-balance","Calisthenics: Beinkontrolle und Balance","calisthenics","lower",2,[15,25],["none"],"Freie Fläche, feste Wand und stabile niedrige Stufe","Kniebeuge mit Pause, niedrige Step-ups und gestütztes Wadenheben. Tritt mit dem ganzen Fuß auf und steigere die Stufe nicht bei Wackeln.",["bodyweight-07","bodyweight-23","bodyweight-14"]),
  newRoutine("calisthenics-side-line","Calisthenics: Seitliche Rumpflinie","calisthenics","core",2,[12,22],["none"],"Rutschfeste Matte","Seitstütz, Bird Dog und kontrollierter Curl-up. Verkürze die Hebel oder Haltezeit, wenn du die Linie nicht halten kannst.",["bodyweight-17","bodyweight-19","bodyweight-21"]),
  newRoutine("calisthenics-push-floor","Calisthenics: Bodendruck und Schulterkontrolle","calisthenics","upper",3,[18,28],["none"],"Freie rutschfeste Fläche, optional kippsichere Erhöhung","Normale Liegestütze, Y-Heben und Unterarmstütz. Die erhöhte Alternative ist sinnvoll, sobald die Körperlinie nicht stabil bleibt.",["bodyweight-03","bodyweight-26","bodyweight-16"]),
  newRoutine("calisthenics-split-core","Calisthenics: Split Squat und Rumpfkontrolle","calisthenics","full",3,[18,28],["none"],"Rutschfeste Matte und Wand zum Abstützen","Kombiniere Split Squat, erhöhte Liegestütze und Dead Bug. Bewegungsqualität vor Tempo; beide Seiten gleichmäßig trainieren.",["bodyweight-11","bodyweight-02","bodyweight-18"]),
  newRoutine("calisthenics-quiet-condition","Calisthenics: Kondition mit kontrolliertem Stütz","calisthenics","cardio",3,[18,28],["none"],"Freie Fläche und rutschfeste Matte","Seitliche Schritte, langsame Mountain Climbers und kurze Crawls verbinden. Pausiere, bevor Tempo oder Stützposition unkontrolliert werden.",["bodyweight-29","bodyweight-22","bodyweight-27"]),
  newRoutine("calisthenics-pike-push","Calisthenics: Pike- und Trizeps-Druck","calisthenics","upper",4,[22,32],["none"],"Freie rutschfeste Fläche und sichere Erhöhung als Alternative","Pike Push-ups und enge Liegestütze ergänzen. Kopf nicht aufsetzen, kurze Wege nutzen und genügend Pausen einplanen.",["bodyweight-05","bodyweight-04","bodyweight-16"]),
  newRoutine("calisthenics-lateral-strength","Calisthenics: Einbeinige & seitliche Beinkraft","calisthenics","lower",4,[24,34],["none"],"Freie Fläche, Wand zum Abstützen und Matte","Seitliche Ausfallschritte, einbeinige Glute Bridge und abgestütztes einbeiniges Wadenheben. Ruhe beide Seiten vollständig aus.",["bodyweight-10","bodyweight-13","bodyweight-15"]),
  newRoutine("calisthenics-hollow-crawl","Calisthenics: Hollow und langsamer Crawl","calisthenics","core",4,[22,32],["none"],"Freie Fläche und rutschfeste Matte","Kleine Crawl-Schritte und kurze Hollow-Haltephasen, danach kontrollierter Dead Bug. Knie absetzen, sobald der Stütz nachlässt.",["bodyweight-28","bodyweight-27","bodyweight-18"]),
  newRoutine("calisthenics-floor-athlete","Calisthenics: Bodenkraft mit vier Bewegungsmustern","calisthenics","full",5,[28,35],["none"],"Freie Fläche, rutschfeste Matte und Wand zum Abstützen","Pike-Druck, Split Squat, langsamer Crawl und kontrollierter Reverse Crunch. Erst wählen, wenn alle Varianten einzeln sicher gelingen. Kein Zeitdruck.",["bodyweight-05","bodyweight-11","bodyweight-27","bodyweight-20"]),
  newRoutine("calisthenics-pressure-control","Calisthenics: Fortgeschrittenes Druck- und Stütztraining","calisthenics","upper",5,[28,35],["none"],"Freie rutschfeste Fläche, Matte und kippsichere Erhöhung","Zwei Druckwinkel und seitliche Stabilität fordern Zusammenspiel. Bei nachlassender Technik zur erhöhten Variante wechseln oder den Satz beenden.",["bodyweight-03","bodyweight-05","bodyweight-17","bodyweight-26"]),
  newRoutine("calisthenics-single-leg-combo","Calisthenics: Komplexe einbeinige Kontrolle","calisthenics","lower",5,[28,35],["none"],"Stabile niedrige Stufe, feste Wand und Matte","Step-ups, Rückwärts-Ausfallschritte, einbeinige Brücke und einbeiniges Wadenheben. Wähle Stabilitätshilfe und lasse Wiederholungen in Reserve.",["bodyweight-23","bodyweight-08","bodyweight-13","bodyweight-15"]),
];

export function filterArenaRoutines({place="all",goal="all",equipment="all",maxMinutes="all",difficulty="all"}={}) {
  return arenaRoutines.filter(item=>
    (place==="all"||item.place===place) &&
    (goal==="all"||item.goal===goal) &&
    (equipment==="all"||item.equipment.includes(equipment)) &&
    (difficulty==="all"||item.difficulty===Number(difficulty)) &&
    (maxMinutes==="all"||item.minutes[1]<=Number(maxMinutes)));
}

export function routineExercises(routine,catalog) {
  const index = new Map(catalog.map(exercise=>[exercise.slug,exercise]));
  const known = [...new Set(routine.slugs)].map(slug=>index.get(slug));
  return known.every(Boolean) ? known : [];
}

export function mergeArenaExercises(selected, additions) {
  const slugs = new Set(selected.map(exercise=>exercise.slug));
  const result = [...selected];
  for (const exercise of additions) {
    if (!slugs.has(exercise.slug)) {
      result.push(exercise);
      slugs.add(exercise.slug);
    }
  }
  return result;
}
