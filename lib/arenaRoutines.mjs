export const routinePlaces = { all:"Überall", home:"Zuhause", gym:"Gym" };
export const routineGoals = { all:"Alle Ziele", full:"Ganzkörper", upper:"Oberkörper", lower:"Unterkörper", core:"Rumpf & Stabilität", cardio:"Ausdauer", easy:"Leichter Wiedereinstieg" };
export const routineEquipment = { all:"Alle Geräte", none:"Ohne Trainingsgeräte", dumbbells:"Kurzhanteln", machines:"Studio-Maschinen", cable:"Seilzug" };
export const routineTimes = { all:"Beliebig", 15:"Bis ca. 15 Min.", 25:"Bis ca. 25 Min.", 35:"Bis ca. 35 Min." };

const routine = (id,label,place,goal,level,minutes,equipment,gear,description,slugs) =>
  ({id,label,place,goal,level,minutes,equipment,gear,description,slugs});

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
];

export function filterArenaRoutines({place="all",goal="all",equipment="all",maxMinutes="all"}={}) {
  return arenaRoutines.filter(item=>
    (place==="all"||item.place===place) &&
    (goal==="all"||item.goal===goal) &&
    (equipment==="all"||item.equipment.includes(equipment)) &&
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
