// Original, exercise-specific cues keyed by Arena slug. No loads, ranges or
// individual training prescriptions; equipment setup varies by machine.
const technique = (setup, move, reset, cue) => Object.freeze({
  steps: Object.freeze([setup, move, reset]),
  cue,
});

export const arenaGymTechnique = Object.freeze({
  "gym-01": technique(
    "Stell den Sitz so ein, dass die Griffe etwa auf Brusthöhe liegen. Füße flach aufstellen und am Rückenpolster anlehnen.",
    "Drück die Griffe nach vorn, während Handgelenke und Unterarme in einer Linie bleiben.",
    "Lass die Griffe zurückkommen, bis die Oberarme etwa auf Höhe des Körpers sind.",
    "Ellbogen am Ende nicht einrasten lassen."
  ),
  "gym-02": technique(
    "Stell das Rack passend ein und nutze Sicherheitsablagen oder eine eingewiesene Hilfsperson. Leg dich unter die Stange, Füße fest am Boden.",
    "Greif die Stange mit umschlossenen Daumen und senk sie ruhig zur unteren Brust. Halte die Unterarme dabei möglichst senkrecht.",
    "Drück die Stange wieder über die Schultern. Lege sie nach dem Satz sicher auf beiden Haken ab.",
    "Nicht auf der Brust abfedern; Gesäß und oberer Rücken bleiben auf der Bank."
  ),
  "gym-03": technique(
    "Nutze eine leicht geneigte Bank, stell beide Füße fest auf und bring die Hanteln neben die obere Brust.",
    "Drück beide Hanteln in einem kleinen Bogen nach oben. Die Ellbogen zeigen schräg nach außen statt ganz zur Seite.",
    "Senke die Hanteln auf demselben Weg, bis die Oberarme etwa auf Höhe des Oberkörpers sind.",
    "Die Hanteln oben nicht gegeneinanderschlagen."
  ),
  "gym-04": technique(
    "Stell den Sitz so ein, dass Griffe oder Armauflagen etwa auf Schulterhöhe beginnen. Rücken am Polster halten.",
    "Führ die Arme vor der Brust zusammen. Lass die Ellbogen dabei leicht gebeugt und behalte diesen Winkel bei.",
    "Öffne die Arme in einem ruhigen Bogen nur bis zur bequemen Startstellung.",
    "Nicht mit dem Oberkörper nach vorn schieben."
  ),
  "gym-05": technique(
    "Für die waagerechte Variante stell beide Kabel etwa auf Brust- oder Schulterhöhe und geh mit einem Fuß leicht nach vorn.",
    "Führ die Griffe mit weich gebeugten Ellbogen in einem Bogen vor der Brust zusammen.",
    "Öffne die Arme ruhig, ohne nach hinten auszuweichen oder die Ellbogen nachzustrecken.",
    "Denk an eine Umarmung, nicht an eine Brustpresse."
  ),
  "gym-06": technique(
    "Stell das Oberschenkelpolster so ein, dass die Beine sicher sitzen. Greif die Stange etwa schulterbreit oder etwas breiter.",
    "Zieh die Ellbogen nach unten und die Stange vor dem Gesicht zur oberen Brust, so weit wie bequem.",
    "Führ die Stange kontrolliert hoch und lass die Arme wieder lang werden, ohne vom Sitz abzuheben.",
    "Stange nicht hinter den Kopf ziehen."
  ),
  "gym-07": technique(
    "Setz dich vor den tiefen Kabelzug, stell beide Füße auf die Platten und lass die Knie leicht gebeugt.",
    "Zieh den Griff mit den Ellbogen dicht am Körper zum unteren Rippenbogen. Sitz dabei aufrecht.",
    "Streck die Arme wieder nach vorn. Lass die Schulterblätter mitgleiten, ohne den Rücken rund zu ziehen.",
    "Der Oberkörper bleibt ruhig statt vor- und zurückzuschaukeln."
  ),
  "gym-08": technique(
    "Lehn den Brustkorb an das Polster und stell die Füße fest auf. Die Griffe oder Hanteln hängen unter den Schultern.",
    "Zieh die Ellbogen nach hinten, bis die Hände auf Höhe des Rumpfs sind. Die Brust bleibt am Polster.",
    "Lass die Arme wieder in Richtung Boden sinken, ohne die Hanteln oder den Gewichtsblock fallen zu lassen.",
    "Beweg die Schultern nicht Richtung Ohren."
  ),
  "gym-09": technique(
    "Stütz eine Hand auf eine stabile Bank. Stell die Füße sicher auf und lass die Kurzhantel unter der freien Schulter hängen.",
    "Zieh die Hantel mit dem Ellbogen Richtung hintere Hosentasche. Brustkorb und Becken zeigen weiter zum Boden.",
    "Streck den Arm, bis die Hantel wieder frei unter der Schulter hängt. Wechsle dann die Seite.",
    "Den Rumpf nicht aufdrehen, um die Hantel weiter zu ziehen."
  ),
  "gym-10": technique(
    "Befestige das Seil etwa auf Augenhöhe und geh so weit zurück, dass es bei langen Armen leicht gespannt ist.",
    "Zieh die Seilenden seitlich Richtung Schläfen. Die Ellbogen wandern nach außen, die Hände bleiben getrennt.",
    "Streck die Arme wieder vor, während Kopf und Brustkorb unverändert bleiben.",
    "Mit wenig Last beginnen, damit das Seil nicht zum Kinn heruntergezogen wird."
  ),
  "gym-11": technique(
    "Stell den Sitz so ein, dass die Griffe knapp über den Schultern starten. Rücken am Polster und Füße am Boden.",
    "Drück die Griffe nach oben und halte die Handgelenke über den Ellbogen.",
    "Senke die Griffe bis zur angenehmen Startposition. Der Gewichtsblock bleibt unter Kontrolle.",
    "Nicht ins Hohlkreuz ausweichen, um weiter nach oben zu kommen."
  ),
  "gym-12": technique(
    "Setz dich auf eine stabile Bank und bring die Hanteln neben die Schultern. Lass die Ellbogen leicht vor der Körperlinie.",
    "Drück die Kurzhanteln nach oben. Lass die Hände oben näher zusammenkommen, ohne sie zu berühren.",
    "Führ die Hanteln ruhig wieder nach außen und auf Höhe der Schultern zurück.",
    "Beide Hanteln gleichmäßig führen; die Rippen nicht nach vorn schieben."
  ),
  "gym-13": technique(
    "Stell dich aufrecht hin und halte die Kurzhanteln neben den Oberschenkeln. Lass die Hände neutral.",
    "Heb beide Arme mit leicht gebeugten Ellbogen seitlich und etwas vor dem Körper etwa bis Schulterhöhe oder niedriger.",
    "Senke die Arme auf demselben Weg bis neben die Hüften.",
    "Führe den Bogen mit den Ellbogen, ohne die Hanteln zu kippen."
  ),
  "gym-14": technique(
    "Setz dich mit dem Gesicht zum Polster. Stell den Sitz so ein, dass die Griffe etwa auf Schulterhöhe liegen.",
    "Öffne die Arme in einem weiten Bogen nach außen. Halte die Ellbogen dabei leicht gebeugt.",
    "Führ die Griffe nach vorn zusammen, ohne den Brustkorb vom Polster zu lösen.",
    "Die Arme nur so weit öffnen, wie die Schultern ruhig bleiben."
  ),
  "gym-15": technique(
    "Halte zwei Kurzhanteln seitlich am Körper, zu Beginn mit den Handflächen nach vorn oder leicht nach innen.",
    "Beug die Ellbogen und dreh die Handflächen beim Anheben nach oben. Die Oberarme bleiben neben dem Rumpf.",
    "Senke die Hanteln ohne Schwung bis zu langen Armen.",
    "Die Handgelenke bleiben gerade; nicht aus der Hüfte nachhelfen."
  ),
  "gym-16": technique(
    "Halte die Kurzhanteln wie zwei Hämmer, mit den Handflächen zueinander und den Daumen vorn.",
    "Beug die Ellbogen und heb die Hanteln, ohne die Handflächen zur Decke zu drehen.",
    "Senke die Hanteln wieder neben die Oberschenkel und behalte den Neutralgriff bei.",
    "Die Ellbogen nicht nach vorne wandern lassen."
  ),
  "gym-17": technique(
    "Befestige einen geraden oder abgewinkelten Griff am tiefen Kabel und greif von unten. Stell dich dicht vor den Zug.",
    "Führ den Griff durch Beugen der Ellbogen Richtung Brust, ohne die Oberarme vor den Körper zu ziehen.",
    "Lass das Kabel die Hände kontrolliert wieder Richtung Oberschenkel führen.",
    "Bleib beim Anheben aufrecht, statt gegen das Kabel nach hinten zu lehnen."
  ),
  "gym-18": technique(
    "Häng ein Seil oder eine kurze Stange am hohen Kabel ein. Halte die Ellbogen neben dem Rumpf und die Unterarme vor dir.",
    "Drück den Griff nach unten, bis die Arme fast gestreckt sind. Die Oberarme bewegen sich dabei kaum.",
    "Lass die Unterarme wieder hochkommen, bis du ohne Schulterbewegung in der Startposition bist.",
    "Nicht mit dem Körpergewicht auf den Griff drücken."
  ),
  "gym-19": technique(
    "Für die Kurzhantelvariante setz dich stabil hin, halte eine leichte Hantel sicher mit beiden Händen und bring sie über den Kopf.",
    "Beug nur die Ellbogen und senk die Hantel kontrolliert hinter den Kopf, soweit angenehm.",
    "Streck die Ellbogen wieder nach oben und halte den Brustkorb über dem Becken.",
    "Den Bewegungsradius nicht erzwingen; Ellbogen bleiben ungefähr nach vorn ausgerichtet."
  ),
  "gym-20": technique(
    "Stell das Polster passend ein und setz die Füße etwa hüft- bis schulterbreit auf die Plattform. Beachte die Entriegelung des Geräts.",
    "Lass die Plattform oder den Sitz herankommen. Knie folgen den Fußspitzen, Rücken und Gesäß bleiben am Polster.",
    "Drück mit dem ganzen Fuß zurück, bis die Beine beinahe gestreckt sind.",
    "Knie nicht einrasten lassen; stoppe tiefer unten, bevor sich das Becken vom Polster hebt."
  ),
  "gym-21": technique(
    "Richte das Kniegelenk an der Drehachse des Geräts aus. Die Rolle liegt vorne am Schienbein ein Stück oberhalb des Fußes.",
    "Streck die Knie, bis die Unterschenkel angehoben sind. Die Oberschenkel bleiben auf dem Sitz.",
    "Senke die Rolle wieder ab, ohne dass der Gewichtsblock am Ende aufschlägt.",
    "Nicht mit den Füßen kicken oder aus dem Becken Schwung holen."
  ),
  "gym-22": technique(
    "Setz dich so, dass die Knie an der Drehachse liegen. Das obere Polster hält die Oberschenkel, die bewegliche Rolle liegt hinten am Unterschenkel.",
    "Beug die Knie und zieh die Fersen unter den Sitz. Das Gesäß bleibt hinten am Polster.",
    "Streck die Knie wieder langsam Richtung Ausgangslage.",
    "Der Zug kommt aus den Knien, nicht aus einem Vorschieben des Beckens."
  ),
  "gym-23": technique(
    "Leg dich bäuchlings auf das Gerät und richte die Knie an der Drehachse aus. Platziere die Rolle hinten knapp oberhalb der Fersen.",
    "Zieh die Fersen Richtung Gesäß, indem du die Knie beugst. Das Becken bleibt auf der Auflage.",
    "Lass die Beine wieder länger werden und nimm den Zug nicht durch Fallenlassen der Rolle weg.",
    "Nicht ins Hohlkreuz ziehen, wenn die Rolle schwer wird."
  ),
  "gym-24": technique(
    "Halt eine Kurzhantel oder Kettlebell nah vor der Brust. Stell die Füße stabil auf und lass die Fußspitzen leicht nach außen zeigen.",
    "Beug Knie und Hüfte gemeinsam. Lass die Knie in Richtung der Fußspitzen wandern.",
    "Drück dich über beide ganzen Füße nach oben und behalte die Hantel nah am Brustkorb.",
    "Geh nur so tief, wie die Fersen am Boden bleiben."
  ),
  "gym-25": technique(
    "Übe im Rack mit passenden Sicherheitsablagen. Leg die Stange auf den oberen Rücken und geh nach dem Herausheben mit wenigen Schritten zurück.",
    "Spann den Rumpf an, beug Knie und Hüfte gemeinsam und halte den Druck über dem ganzen Fuß.",
    "Richte Hüfte und Knie wieder auf. Tritt nach dem Satz erst mit sicherem Stand an die Haken zurück.",
    "Die Stange liegt auf dem oberen Rücken, nicht direkt auf dem Nacken."
  ),
  "gym-26": technique(
    "Starte im Stand mit der Stange vor den Oberschenkeln und lass die Knie leicht gebeugt.",
    "Schieb die Hüfte nach hinten und führ die Stange dicht an den Beinen abwärts, bis die Rückseiten der Oberschenkel spürbar arbeiten.",
    "Schieb die Hüfte wieder nach vorn, bis du aufrecht stehst. Die Stange muss den Boden nicht berühren.",
    "Der Kniewinkel bleibt fast gleich; beuge an der Hüfte statt im Rücken."
  ),
  "gym-27": technique(
    "Richte Polster oder Gurt am Becken nach Geräteanleitung ein. Stell beide Füße auf die Plattform und stütz den oberen Rücken ab.",
    "Drück durch die Füße und heb das Becken. Oben bilden Schulter, Hüfte und Knie ungefähr eine Linie.",
    "Lass das Becken kontrolliert wieder sinken und halte die Füße flach auf der Plattform.",
    "Oben aufhören, bevor der untere Rücken ins Hohlkreuz ausweicht."
  ),
  "gym-28": technique(
    "Stell nur die Fußballen auf die vorgesehene Kante und richte Auflage oder Polster nach der Geräteanleitung ein.",
    "Drück die Fersen nach oben, ohne nach innen oder außen abzukippen. Die Position der Knie bleibt gleich.",
    "Senke die Fersen langsam zurück, bis du die bequeme Ausgangsposition erreichst.",
    "Beim stehenden Gerät Knie weich lassen; beim sitzenden bleiben die Oberschenkel unter dem Polster."
  ),
  "gym-29": technique(
    "Knie vor dem hohen Seilzug auf einer Matte. Halte die Seilenden neben dem Kopf und lass die Hüften über den Knien.",
    "Führ die Rippen durch Einrollen des Rumpfs Richtung Becken. Die Hände halten das Seil nur fest.",
    "Richte den Rumpf wieder auf, ohne das Becken auf die Fersen zu setzen.",
    "Nicht an Nacken oder Armen reißen; der Oberkörper bewegt das Seil."
  ),
  "gym-30": technique(
    "Stell dich seitlich zum Zug auf Brusthöhe. Halte den Einzelgriff mit beiden Händen vor dem Brustbein.",
    "Drück die Hände gerade nach vorn. Becken und Schultern bleiben nach vorn gerichtet statt zum Zug zu drehen.",
    "Hol die Hände zurück zur Brust. Wiederhole die Bewegung danach mit der anderen Seite zum Kabel.",
    "Leicht beginnen; die Übung ist ein Widerstand gegen Drehung, keine Drehbewegung."
  ),
  "floor-press": technique(
    "Leg dich mit zwei leichten Kurzhanteln auf den Rücken und stell die Füße auf. Halte die Hanteln über der Brust.",
    "Beug die Ellbogen und senke die Oberarme schräg zur Seite ab, bis sie den Boden leicht berühren.",
    "Drück beide Hanteln wieder nach oben, ohne vom Boden abzufedern.",
    "Handgelenke bleiben über den Ellbogen."
  ),
  "neutral-pull": technique(
    "Setz dich unter den Kabelzug und stabilisiere die Oberschenkel unter dem Polster. Fasse den Parallelgriff mit Handflächen zueinander.",
    "Führ die Ellbogen nach unten und den Griff schräg zur oberen Brust.",
    "Lass den Griff wieder nach oben gleiten, ohne dich vom Kabel hochziehen zu lassen.",
    "Das Gesicht bleibt frei: Griff vor dem Kopf führen."
  ),
  "cable-row-single": technique(
    "Richte dich mit stabilem Stand zum tiefen Kabel aus. Fass den Einzelgriff mit einer Hand und halte die Schultern auf gleicher Höhe.",
    "Zieh den Ellbogen eng neben die Taille und führe den Griff zu den unteren Rippen.",
    "Lass den Arm wieder zum Kabel gleiten, ohne dass der Brustkorb mitdreht. Dann die Seite wechseln.",
    "Die freie Hand kann am unteren Rippenbogen prüfen, dass der Rumpf ruhig bleibt."
  ),
  "cable-lateral": technique(
    "Stell dich seitlich zu einem tiefen Kabel und fass den Griff mit der weiter entfernten Hand. Der Zug läuft vor dem Körper.",
    "Heb den Arm mit leicht gebeugtem Ellbogen seitlich und etwas vor dem Körper an.",
    "Senke den Arm langsam in Richtung Hüfte, ohne dass das Kabel die Hand nach innen reißt.",
    "Nicht mit der Schulter hochzucken; Schulterhöhe muss nicht erreicht werden."
  ),
  "cable-hammer": technique(
    "Häng ein Seil am tiefen Kabel ein und halte die Seilenden mit Handflächen zueinander vor den Oberschenkeln.",
    "Beug beide Ellbogen und führ das Seil nach oben. Handflächen bleiben einander zugewandt.",
    "Lass das Seil kontrolliert ab, ohne die Schultern nach vorn zu kippen.",
    "Der Oberkörper bleibt senkrecht, auch am schwersten Punkt."
  ),
  "leg-abduction": technique(
    "Richte Sitz und äußere Kniepolster so ein, dass du bequem sitzt. Stell beide Füße auf die vorgesehenen Halterungen.",
    "Drück die Knie gegen die Polster nach außen und lasse das Becken ruhig.",
    "Führ die Knie wieder nach innen, ohne dass die Gewichte zusammenprallen.",
    "Nicht mit den Händen an den Knien nachhelfen."
  ),
  "cable-high-row": technique(
    "Befestige ein Seil ungefähr auf Schulterhöhe und stell dich so weit zurück, dass die Arme vor dem Körper lang sind.",
    "Zieh die Ellbogen nach außen und hinten. Führe die Hände zu den Schultern, ohne das Seil zu den Ohren hochzuziehen.",
    "Lass die Hände kontrolliert wieder zum Kabel wandern und behalte leicht gebeugte Knie.",
    "Beim Ziehen nicht aus dem unteren Rücken nach hinten lehnen."
  ),
  "machine-biceps": technique(
    "Stell die Sitzhöhe so ein, dass die Oberarme bequem aufliegen und sich die Ellbogen am Drehpunkt der Maschine befinden.",
    "Beug die Ellbogen, bis der Griff angehoben ist. Lass die Handgelenke dabei neutral.",
    "Lass den Griff ruhig zurück und behalte den Kontakt der Oberarme zum Polster.",
    "Die Schultern nicht mit anheben, wenn der Widerstand zunimmt."
  ),
  "machine-triceps": technique(
    "Stell den Sitz der Maschine mit Armauflage so ein, dass die Oberarme auf dem Polster liegen und die Ellbogen bequem am Drehpunkt sind.",
    "Strecke die Ellbogen gegen den Widerstand der Maschine, ohne die Oberarme vom Polster abzuheben.",
    "Leite die Rückbewegung nur durch Beugen der Ellbogen ein und lass den Griff nicht zurückschnellen.",
    "Die Ellbogen am Ende der Streckung nicht ruckartig durchdrücken."
  ),
  "machine-seated-row": technique(
    "Stell den Sitz so ein, dass du die Griffe mit langen Armen erreichst, ohne vom Sitz oder Polster abrücken zu müssen.",
    "Führ die Ellbogen nah am Oberkörper nach hinten und zieh die Griffe zum Rumpf.",
    "Gib die Griffe mit ruhigem Sitz wieder nach vorn frei, bis die Arme erneut lang sind.",
    "Nicht nach hinten werfen, um die Griffe näher heranzuziehen."
  ),
});

export function getArenaGymTechnique(slug) {
  return typeof slug === "string" && Object.hasOwn(arenaGymTechnique, slug) ? arenaGymTechnique[slug] : null;
}

// Optional editorial caveats; do not override or reinterpret the canonical zones.
export const arenaGymAnatomyNotes = Object.freeze({
  "gym-14": {
    note: "Die Schulterzone markiert hier vor allem die hintere Schulter. Auch der M. infraspinatus arbeitet mit; Handposition und Zugrichtung beeinflussen die Beteiligung. Die Körperkarte kann diese Strukturen nicht getrennt zeigen.",
    source: "https://pubmed.ncbi.nlm.nih.gov/23302754/",
  },
  "gym-16": {
    note: "Der Neutralgriff beansprucht mehrere Ellbogenbeuger, nicht nur den Bizeps. Dazu zählt der Oberarmspeichenmuskel im Unterarm. Die beiden Farbstufen sind eine grobe Orientierung, keine Aktivitätsmessung.",
    source: "https://pubmed.ncbi.nlm.nih.gov/36976950/",
  },
  "cable-hammer": {
    note: "Auch beim Seilzug arbeiten bei neutralem Griff mehrere Ellbogenbeuger zusammen. Der Oberarmspeichenmuskel im Unterarm wird durch die Bizeps-Zone allein nicht dargestellt.",
    source: "https://pubmed.ncbi.nlm.nih.gov/36976950/",
  },
});
