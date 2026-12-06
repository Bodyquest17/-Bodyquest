const plan=(id,label,level,gear,steps)=>({id,label,level,gear,steps:steps.map(([slug,seconds])=>({slug,seconds}))});
export const guidePlanGroups = {
  mobility: [
    plan("mobility-desk-upper","Schreibtisch-Pause: Brustkorb & Schultern","Einstieg","Stabiler Stuhl mit halbhoher Lehne",[["mobility-seated-scapular-squeeze",50],["turn-chair",60],["mobility-seated-thoracic-extension",60]]),
    plan("mobility-hips-standing","Hüfte & Innenseite der Beine im Stand","Einstieg","Feste Wand als Stütze, freie Fläche",[["mobility-supported-hip-gate",60],["mobility-standing-adductor-shift",60],["hip-hinge-wall",60]]),
    plan("mobility-ankles-feet","Sprunggelenke & Füße lockern","Einstieg","Stabiler Stuhl und feste Wand",[["ankle-circle",60],["mobility-supported-standing-foot-roll",60],["mobility-ankle-knee-to-wall",60]]),
    plan("mobility-spine-mat","Wirbelsäule & Brustkorb auf der Matte","Einstieg","Matte und kleines Kissen",[["mobility-cat-cow",60],["side-lying-book",80],["mobility-thread-needle",60]]),
    plan("mobility-shoulders-reach","Schulterbeweglichkeit ohne Gewichte","Einstieg","Feste Wand und Handtuch",[["mobility-single-arm-circles",60],["face-scart",60],["mobility-shoulder-towel-assisted-reach",60]]),
    plan("mobility-wrists","Hände, Unterarme & Handgelenke","Einstieg","Stabiler Stuhl und Matte",[["mobility-seated-palm-turn",60],["mobility-prayer-wrist-slide",60],["quadruped-wrist-load",50]]),
    plan("mobility-neck-upper","Nacken & oberer Rücken im Sitzen","Einstieg","Stabiler Stuhl",[["mobility-seated-chin-glide",45],["neck-turn-sitting",60],["arm-reach",60]]),
    plan("mobility-hip-rotation","Hüftrotation & Kontrolle am Boden","Basis bekannt","Matte, bei Bedarf festes Kissen",[["seated-hip-rotation-switch",65],["mobility-90-90-hip-hinge",65],["quadruped-hip-rock",60]]),
    plan("mobility-leg-line","Bewegliche Beine: Wade bis Hüfte","Einstieg","Stabile Wand, Matte und glatte Unterlage",[["wall-calf",60],["supine-heel-slide",60],["half-kneeling-hip-flexor",60]]),
    plan("mobility-standing-full","Ganzkörper-Mobilität im Stand","Einstieg","Freie Fläche und feste Wand",[["mobility-standing-side-hand-slide",60],["mobility-standing-back-extension",45],["hip-hinge-wall",60],["mobility-ankle-knee-to-wall",60]]),
  ],
  cardio: [
    plan("cardio-low-impact-start","Cardio-Einstieg ohne Sprünge","Einstieg","Freie rutschfeste Fläche",[["low-step-touch",120],["cardio-step-jack-no-jump",90],["low-step-touch",120]]),
    plan("cardio-chair","Cardio auf dem Stuhl","Einstieg","Stabiler Stuhl ohne Rollen",[["cardio-seated-heel-digs",120],["cardio-seated-side-toe-tap",120],["cardio-seated-alternating-forward-reach",90]]),
    plan("cardio-walking","Geh-Einheit mit sanften Tempowechseln","Einstieg","Ebene freie Gehstrecke",[["easy-walk",180],["easy-walk",360],["easy-walk",180]]),
    plan("cardio-bike","Rad-Ergometer: Ausdauer zum Einstieg","Einstieg","Festes Rad-Ergometer",[["stationary-bike",180],["stationary-bike",420],["stationary-bike",180]]),
    plan("cardio-step-sequence","Schrittkombi ohne Springen","Einstieg","Freie rutschfeste Fläche",[["low-step-touch",100],["cardio-v-step-floor",100],["low-impact-box-step",100],["low-step-touch",80]]),
    plan("cardio-walk-jog","Gehen & Joggen im Wechsel","Basis bekannt","Ebene freie Strecke und passende Schuhe",[["easy-walk",240],["walk-jog-easy",360],["easy-walk",180]]),
    plan("cardio-gym-elliptical","Crosstrainer: ruhige Ausdauereinheit","Einstieg","Crosstrainer",[["elliptical",180],["elliptical",360],["elliptical",180]]),
    plan("cardio-pool","Wasser-Cardio im flachen Becken","Einstieg","Beaufsichtigtes Bad, flaches Becken mit sicherem Stand",[["aqua-walk",180],["cardio-aqua-side-steps",180],["aqua-walk",180]]),
    plan("cardio-coordination","Cardio mit Schritt-Koordination","Basis bekannt","Rutschfeste Fläche und flache Markierungen",[["low-step-touch",100],["cardio-march-quarter-turn",120],["cardio-three-point-foot-tap",120],["low-step-touch",80]]),
    plan("cardio-gym-treadmill","Laufband: Gehen mit sanfter Steigung","Einstieg","Laufband mit Sicherheitsclip",[["cardio-treadmill-gentle-incline",180],["cardio-treadmill-gentle-incline",300],["cardio-treadmill-gentle-incline",180]]),
  ],
  regeneration: [
    plan("recovery-post-training","Cool-down nach dem Ganzkörpertraining","Sanft","Ebene Strecke, bequeme Schuhe, feste Wand und Stuhl",[["recovery-walk",180],["recovery-wall-calf-bent-knee",60],["recovery-chest",60]]),
    plan("recovery-legs","Nach dem Beintag: Vorder- & Rückseite","Sanft","Matte, kleines Kissen und stabiler Stuhl",[["recovery-side-lying-quad",60],["recovery-seated-hamstring-hinge",60],["recovery-glute",60]]),
    plan("recovery-shoulders","Nach dem Oberkörpertag: Schultern & Brust","Sanft","Stabiler Stuhl",[["recovery-shoulder-roll",45],["recovery-cross-body-shoulder",60],["recovery-chest",60]]),
    plan("recovery-evening","Abendroutine: ruhig atmen & lösen","Sanft","Matte und stabiler Stuhl",[["recovery-pelvic-tilt",60],["recovery-single-knee-hug",60],["recovery-supported-breathing",120]]),
    plan("recovery-feet","Nach langem Stehen: Füße & Waden","Sanft","Stabiler Stuhl und feste Wand",[["recovery-ankle",60],["recovery-seated-toe-extension",55],["recovery-wall-calf-bent-knee",60]]),
    plan("recovery-hips","Am Ruhetag: Hüfte & Gesäß","Sanft","Matte und stabiler Stuhl",[["recovery-seated-figure-four",60],["recovery-seated-butterfly",60],["recovery-single-knee-hug",60]]),
    plan("recovery-desk-neck","Bildschirmpause: Nacken & Schultergürtel","Sanft","Stabiler Stuhl",[["recovery-seated-neck-side-tilt",60],["recovery-seated-neck-forward-release",50],["recovery-seated-upper-back-hug",60]]),
    plan("recovery-grip","Nach dem Greifen: Finger & Unterarme","Sanft","Stabiler Stuhl",[["recovery-seated-finger-open-close",45],["recovery-palm-up-forearm",60],["recovery-palm-down-forearm",60]]),
    plan("recovery-back-mat","Ruhiger Rücken-Ausklang auf der Matte","Sanft","Matte, Kissen, weiche Armauflage und Handtuch",[["recovery-child-pose-reach",60],["recovery-side-lying-rib-reach",60],["recovery-prone-resting-breath",90]]),
    plan("recovery-soft-roller","Waden & Fußsohlen sanft ausrollen","Basis bekannt","Weiche Rolle, weicher Ball, Matte, Stuhl und bequeme Schuhe",[["recovery-walk",120],["recovery-roller-calf",70],["recovery-soft-ball-sole",60]]),
  ],
};

export const cardioPhases=["Locker beginnen","Im Gesprächstempo bleiben","Ruhig ausklingen lassen"];
export const guidePlanMinutes=plan=>Math.ceil(plan.steps.reduce((sum,step)=>sum+step.seconds,0)/60);
