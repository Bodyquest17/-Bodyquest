// Presentation-only catalog copy. Keep canonical names and slugs intact for data, XP and drafts.
const names = Object.freeze({
  "gym-01": [
    "Machine chest press",
    "Жим от груди в тренажёре"
  ],
  "gym-02": [
    "Barbell bench press",
    "Жим штанги лёжа"
  ],
  "gym-03": [
    "Incline dumbbell press",
    "Жим гантелей на наклонной скамье"
  ],
  "gym-04": [
    "Pec deck fly",
    "Сведение рук в тренажёре «бабочка»"
  ],
  "gym-05": [
    "Cable chest fly",
    "Сведение рук в кроссовере"
  ],
  "gym-06": [
    "Lat pulldown",
    "Тяга верхнего блока"
  ],
  "gym-07": [
    "Seated cable row",
    "Тяга нижнего блока сидя"
  ],
  "gym-08": [
    "Chest-supported row",
    "Тяга с упором грудью"
  ],
  "gym-09": [
    "One-arm dumbbell row",
    "Тяга гантели одной рукой"
  ],
  "gym-10": [
    "Cable face pull",
    "Тяга каната к лицу"
  ],
  "gym-11": [
    "Machine shoulder press",
    "Жим на плечи в тренажёре"
  ],
  "gym-12": [
    "Dumbbell shoulder press",
    "Жим гантелей над головой"
  ],
  "gym-13": [
    "Dumbbell lateral raise",
    "Подъём гантелей в стороны"
  ],
  "gym-14": [
    "Reverse pec deck fly",
    "Обратное разведение рук в тренажёре"
  ],
  "gym-15": [
    "Dumbbell biceps curl",
    "Сгибание рук с гантелями на бицепс"
  ],
  "gym-16": [
    "Dumbbell hammer curl",
    "Молотковые сгибания с гантелями"
  ],
  "gym-17": [
    "Cable biceps curl",
    "Сгибание рук на бицепс на блоке"
  ],
  "gym-18": [
    "Cable triceps pushdown",
    "Разгибание рук на трицепс на верхнем блоке"
  ],
  "gym-19": [
    "Overhead triceps extension",
    "Разгибание рук на трицепс из-за головы"
  ],
  "gym-20": [
    "Leg press",
    "Жим ногами"
  ],
  "gym-21": [
    "Leg extension",
    "Разгибание ног в тренажёре"
  ],
  "gym-22": [
    "Seated leg curl",
    "Сгибание ног сидя"
  ],
  "gym-23": [
    "Lying leg curl",
    "Сгибание ног лёжа"
  ],
  "gym-24": [
    "Goblet squat",
    "Приседание с весом у груди"
  ],
  "gym-25": [
    "Barbell back squat",
    "Приседание со штангой на спине"
  ],
  "gym-26": [
    "Romanian deadlift",
    "Румынская тяга"
  ],
  "gym-27": [
    "Machine hip thrust",
    "Ягодичный мост в тренажёре"
  ],
  "gym-28": [
    "Machine calf raise",
    "Подъём на носки в тренажёре"
  ],
  "gym-29": [
    "Cable crunch",
    "Скручивания на верхнем блоке"
  ],
  "gym-30": [
    "Cable Pallof press",
    "Жим Палофа на блоке"
  ],
  "floor-press": [
    "Dumbbell floor press",
    "Жим гантелей лёжа на полу"
  ],
  "neutral-pull": [
    "Neutral-grip lat pulldown",
    "Тяга верхнего блока нейтральным хватом"
  ],
  "cable-row-single": [
    "Single-arm cable row",
    "Тяга блока одной рукой"
  ],
  "cable-lateral": [
    "Single-arm cable lateral raise",
    "Подъём руки в сторону на блоке"
  ],
  "cable-hammer": [
    "Cable hammer curl",
    "Молотковые сгибания с канатом на блоке"
  ],
  "leg-abduction": [
    "Machine hip abduction",
    "Разведение ног в тренажёре"
  ],
  "cable-high-row": [
    "High cable row",
    "Тяга блока к верхней части груди"
  ],
  "machine-biceps": [
    "Machine biceps curl",
    "Сгибание рук на бицепс в тренажёре"
  ],
  "machine-triceps": [
    "Machine triceps extension",
    "Разгибание рук на трицепс в тренажёре"
  ],
  "kettlebell-floor-lift": [
    "Kettlebell deadlift from the floor",
    "Становая тяга гири с пола"
  ],
  "side-lying-external-rotation": [
    "Side-lying shoulder external rotation",
    "Внешнее вращение плеча лёжа на боку"
  ],
  "standing-band-pull-apart": [
    "Standing resistance-band pull-apart",
    "Разведение рук с резинкой стоя"
  ],
  "standing-dumbbell-shrug": [
    "Standing dumbbell shrug",
    "Шраги с гантелями стоя"
  ],
  "machine-hip-adduction": [
    "Machine hip adduction",
    "Сведение ног в тренажёре"
  ],
  "cable-straight-arm-pulldown": [
    "Straight-arm cable pulldown",
    "Тяга верхнего блока прямыми руками"
  ],
  "hack-squat-sled": [
    "Hack squat machine",
    "Приседание в гакк-тренажёре"
  ],
  "cable-low-high-chop": [
    "Low-to-high cable chop",
    "Диагональная тяга блока снизу вверх"
  ],
  "landmine-press-half-kneeling": [
    "Half-kneeling landmine press",
    "Жим закреплённой штанги с опорой на одно колено"
  ],
  "gym-stability-ball-crunch": [
    "Stability ball crunch",
    "Скручивания на фитболе"
  ],
  "gym-renegade-row": [
    "Renegade row",
    "Тяга гантели в планке"
  ],
  "gym-one-arm-dumbbell-bench-press": [
    "Single-arm dumbbell bench press",
    "Жим гантели одной рукой лёжа на скамье"
  ],
  "gym-leg-press-calf": [
    "Calf raise on leg press",
    "Подъём на носки в тренажёре для жима ногами"
  ],
  "gym-ball-russian-twist": [
    "Medicine ball Russian twist",
    "Русские скручивания с медболом"
  ],
  "gym-machine-single-leg-press": [
    "Single-leg machine leg press",
    "Жим одной ногой в тренажёре"
  ],
  "gym-incline-bench-rear-fly": [
    "Incline bench rear delt fly",
    "Разведение гантелей на задние дельты с упором на наклонную скамью"
  ],
  "gym-lying-single-leg-curl": [
    "Lying single-leg curl",
    "Сгибание одной ноги лёжа"
  ],
  "gym-close-grip-bench-press": [
    "Close-grip barbell bench press",
    "Жим штанги лёжа узким хватом"
  ],
  "gym-standing-barbell-curl": [
    "Standing barbell curl",
    "Сгибание рук со штангой стоя"
  ],
  "gym-two-kettlebell-front-squat": [
    "Double kettlebell front squat",
    "Фронтальное приседание с двумя гирями"
  ],
  "gym-trap-bar-deadlift": [
    "Trap bar deadlift",
    "Становая тяга с трэп-грифом"
  ],
  "gym-smith-reverse-lunge": [
    "Smith machine reverse lunge",
    "Выпад назад в тренажёре Смита"
  ],
  "gym-cable-standing-hip-extension": [
    "Standing cable hip extension",
    "Отведение ноги назад на нижнем блоке"
  ],
  "gym-assisted-pull-up": [
    "Machine-assisted pull-up",
    "Подтягивания с поддержкой в гравитроне"
  ],
  "gym-dumbbell-wrist-extension": [
    "Dumbbell wrist extension",
    "Разгибание кисти с гантелью"
  ],
  "gym-dumbbell-pullover": [
    "Dumbbell pullover on a bench",
    "Пуловер с гантелью лёжа на скамье"
  ],
  "gym-medball-kneeling-chest-pass": [
    "Kneeling medicine ball chest pass",
    "Бросок медбола от груди с колен"
  ],
  "gym-medball-rotational-wall-throw": [
    "Rotational medicine ball wall throw",
    "Боковой бросок медбола в стену с поворотом"
  ],
  "gym-medball-overhead-slam": [
    "Overhead medicine ball slam",
    "Бросок медбола из положения над головой в пол"
  ],
  "gym-medball-half-kneeling-halo": [
    "Half-kneeling medicine ball halo",
    "Вращение медбола вокруг головы с опорой на одно колено"
  ],
  "gym-medball-high-to-low-chop": [
    "High-to-low medicine ball chop",
    "Опускание медбола по диагонали сверху вниз"
  ],
  "gym-medball-bear-tap": [
    "Medicine ball taps in bear plank",
    "Касание медбола в медвежьей планке"
  ],
  "gym-medball-dead-bug-press": [
    "Dead bug with medicine ball press",
    "Упражнение «мёртвый жук» с упором в медбол"
  ],
  "gym-medball-lunge-rotation": [
    "Reverse lunge with medicine ball rotation",
    "Выпад назад с поворотом корпуса и медболом"
  ],
  "gym-medball-adductor-bridge": [
    "Glute bridge with medicine ball squeeze",
    "Ягодичный мост со сжатием медбола коленями"
  ],
  "gym-safety-bar-squat": [
    "Safety bar squat",
    "Приседание с безопасным грифом"
  ],
  "gym-belt-squat": [
    "Belt squat",
    "Приседание с поясом в тренажёре"
  ],
  "gym-dumbbell-box-step-up": [
    "Dumbbell box step-up",
    "Зашагивание на тумбу с гантелями"
  ],
  "gym-dumbbell-rear-foot-elevated-split-squat": [
    "Dumbbell Bulgarian split squat",
    "Болгарское сплит-приседание с гантелями"
  ],
  "gym-nordic-curl-assisted": [
    "Assisted Nordic hamstring curl",
    "Нордическое сгибание ног с опорой"
  ],
  "gym-cable-standing-hip-abduction": [
    "Standing cable hip abduction",
    "Отведение ноги в сторону на нижнем блоке"
  ],
  "gym-seated-dumbbell-calf-raise": [
    "Seated dumbbell calf raise",
    "Подъём на носки сидя с гантелями"
  ],
  "gym-dumbbell-b-stance-rdl": [
    "Staggered-stance dumbbell Romanian deadlift",
    "Румынская тяга с гантелями в разножке"
  ],
  "gym-45-degree-back-extension": [
    "45-degree hip extension",
    "Разгибание в тазобедренных суставах на скамье под углом 45°"
  ],
  "gym-cable-pull-through": [
    "Cable pull-through",
    "Тяга каната между ног на нижнем блоке"
  ],
  "gym-tibialis-machine-raise": [
    "Machine tibialis raise",
    "Подъём носков в тренажёре на переднюю часть голени"
  ],
  "gym-incline-dumbbell-y-raise": [
    "Incline dumbbell Y raise",
    "Y-подъём гантелей на наклонной скамье"
  ],
  "gym-dumbbell-scaption": [
    "Dumbbell scaption raise",
    "Подъём гантелей в плоскости лопаток"
  ],
  "gym-cable-shoulder-internal-rotation": [
    "Cable shoulder internal rotation",
    "Внутреннее вращение плеча на блоке"
  ],
  "gym-decline-machine-chest-press": [
    "Decline machine chest press",
    "Жим от груди вниз в тренажёре"
  ],
  "gym-t-bar-row": [
    "Standing T-bar row",
    "Тяга Т-грифа стоя"
  ],
  "gym-assisted-dip": [
    "Machine-assisted dip",
    "Отжимания на брусьях с поддержкой в гравитроне"
  ],
  "gym-half-kneeling-unilateral-lat-pulldown": [
    "Half-kneeling single-arm lat pulldown",
    "Тяга верхнего блока одной рукой с опорой на одно колено"
  ],
  "gym-incline-dumbbell-curl": [
    "Incline dumbbell curl",
    "Сгибание рук с гантелями на наклонной скамье"
  ],
  "gym-reverse-ez-curl": [
    "Reverse-grip EZ-bar curl",
    "Сгибание рук с EZ-грифом обратным хватом"
  ],
  "gym-lying-ez-triceps-extension": [
    "Lying EZ-bar triceps extension",
    "Французский жим лёжа с EZ-грифом"
  ],
  "gym-cross-body-cable-triceps-extension": [
    "Cross-body cable triceps extension",
    "Разгибание руки на трицепс по диагонали на блоке"
  ],
  "gym-weight-plate-pinch-lift": [
    "Weight plate pinch lift",
    "Подъём диска щипковым хватом"
  ],
  "gym-captains-chair-knee-raise": [
    "Captain’s chair knee raise",
    "Подъём коленей в упоре на предплечьях"
  ],
  "gym-stability-ball-stir-the-pot": [
    "Stability ball stir the pot",
    "Круги предплечьями на фитболе в планке"
  ],
  "gym-kneeling-ab-wheel-rollout": [
    "Kneeling ab wheel rollout",
    "Выкатывание ролика для пресса с колен"
  ]
});
const aliases = Object.freeze({
  "gym-01": [
    "seated chest press, machine bench press",
    "грудной жим, жим сидя"
  ],
  "gym-02": [
    "flat barbell bench press",
    "горизонтальный жим штанги, жим лёжа"
  ],
  "gym-04": [
    "machine chest fly, pec fly",
    "пек-дек, баттерфляй"
  ],
  "gym-05": [
    "cable crossover",
    "кроссовер"
  ],
  "gym-06": [
    "lat pull down",
    "вертикальная тяга, тяга блока сверху"
  ],
  "gym-14": [
    "reverse machine fly, rear delt fly",
    "обратная бабочка"
  ],
  "gym-20": [
    "machine leg press",
    "жим платформы ногами"
  ],
  "gym-24": [
    "goblet squat",
    "гоблет-присед"
  ],
  "gym-26": [
    "RDL",
    "румынская становая тяга"
  ],
  "gym-27": [
    "machine glute bridge",
    "хип-траст, подъём таза"
  ],
  "gym-29": [
    "kneeling cable crunch",
    "скручивания на блоке"
  ],
  "gym-30": [
    "pallof press",
    "палоф пресс"
  ],
  "gym-assisted-pull-up": [
    "assisted pull up",
    "подтягивания с противовесом"
  ],
  "gym-captains-chair-knee-raise": [
    "vertical knee raise",
    "подъём коленей в висе на локтях"
  ],
  "gym-kneeling-ab-wheel-rollout": [
    "ab roller, ab wheel",
    "ролик для пресса, колесо для пресса"
  ]
});

function localeIndex(language) {
  return language === "en" ? 0 : language === "ru" ? 1 : -1;
}

export function arenaExerciseName(item, language) {
  const index = localeIndex(language);
  return index >= 0 && Object.hasOwn(names, item.slug) ? names[item.slug][index] : item.name;
}

export function arenaLocalNameTerms(item, language) {
  const index = localeIndex(language);
  if (index < 0 || !Object.hasOwn(names, item.slug)) return [];
  const localized = names[item.slug][index];
  const alternatives = Object.hasOwn(aliases, item.slug) ? aliases[item.slug][index] : "";
  const medicineBall = item.slug.startsWith("gym-medball-") || item.slug === "gym-ball-russian-twist";
  return [localized, alternatives, medicineBall ? (index === 0 ? "med ball medball medicine ball" : "медицинский мяч медбол набивной мяч") : ""];
}
