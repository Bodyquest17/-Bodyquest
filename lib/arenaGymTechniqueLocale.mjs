// Reviewed translations of the original German technique steps, keyed only by
// the exact exercise ID. Never reuse instructions for a different exercise.
const entry=(start,move,reset,cue)=>Object.freeze({steps:Object.freeze([start,move,reset]),cue});
const pairs=Object.freeze({
 "gym-01":[
  entry("Adjust the seat so the handles are roughly at chest height. Keep both feet flat and lean against the back pad.","Press the handles forward, keeping your wrists in line with your forearms.","Let the handles return until your upper arms are roughly in line with your torso.","Do not lock your elbows at the end."),
  entry("Отрегулируй сиденье так, чтобы рукоятки были примерно на уровне груди. Поставь стопы полностью на пол и прижмись спиной к опоре.","Выжми рукоятки вперёд, удерживая запястья на одной линии с предплечьями.","Верни рукоятки назад, пока плечи не окажутся примерно на уровне корпуса.","В конце движения не выпрямляй локти до упора.")
 ],
 "gym-02":[
  entry("Adjust the rack and use safety arms or a trained spotter. Lie under the bar with your feet firmly on the floor.","Wrap your thumbs around the bar and lower it steadily toward your lower chest. Keep your forearms as vertical as possible.","Press the bar back over your shoulders. After the set, rack it securely on both hooks.","Do not bounce the bar off your chest. Keep your glutes and upper back on the bench."),
  entry("Настрой стойку и используй страховочные упоры или помощь человека, который умеет страховать. Ляг под гриф, поставив стопы на пол.","Обхвати гриф, замкнув хват большими пальцами, и плавно опусти его к нижней части груди. Держи предплечья по возможности вертикально.","Выжми штангу вверх до положения над плечами. После подхода надёжно поставь гриф на оба крюка.","Не отбивай гриф от груди. Ягодицы и верхняя часть спины остаются на скамье.")
 ],
 "gym-03":[
  entry("Use a slightly inclined bench, plant both feet and bring the dumbbells beside your upper chest.","Press both dumbbells up in a small arc. Point your elbows diagonally outward rather than straight to the sides.","Lower the dumbbells along the same path until your upper arms are roughly in line with your torso.","Do not let the dumbbells strike each other at the top."),
  entry("Поставь скамью под небольшим наклоном, упрись обеими стопами в пол и подними гантели к верхней части груди.","Выжми обе гантели вверх по небольшой дуге. Локти направляй по диагонали наружу, а не строго в стороны.","Опусти гантели по той же траектории, пока плечи не окажутся примерно на уровне корпуса.","Не ударяй гантелями друг о друга в верхней точке.")
 ],
 "gym-04":[
  entry("Adjust the seat so the handles or arm pads start roughly at shoulder height. Keep your back against the pad.","Bring your arms together in front of your chest. Keep the same slight bend in your elbows throughout.","Open your arms in a smooth arc back to a comfortable starting position.","Do not push your torso forward."),
  entry("Отрегулируй сиденье так, чтобы рукоятки или упоры для рук были примерно на уровне плеч. Держи спину у опоры.","Сведи руки перед грудью. Сохраняй небольшой сгиб в локтях на протяжении движения.","Плавно разведи руки по дуге до удобного исходного положения.","Не подавай корпус вперёд.")
 ],
 "gym-05":[
  entry("For the horizontal version, set both pulleys roughly at chest or shoulder height and step slightly forward with one foot.","With softly bent elbows, bring the handles together in an arc in front of your chest.","Open your arms without leaning backward or straightening your elbows further.","Think of a hug rather than a chest press."),
  entry("Для горизонтального варианта установи оба блока примерно на уровне груди или плеч и слегка выставь одну ногу вперёд.","С чуть согнутыми локтями сведи рукоятки перед грудью по дуге.","Плавно разведи руки, не отклоняясь назад и не разгибая локти.","Двигайся так, будто обнимаешь кого-то, а не выполняешь жим.")
 ],
 "gym-06":[
  entry("Adjust the thigh pad so your legs are secure. Grip the bar roughly shoulder-width apart or a little wider.","Draw your elbows down and bring the bar in front of your face toward your upper chest, as far as comfortable.","Guide the bar back up and let your arms lengthen without lifting off the seat.","Do not pull the bar behind your head."),
  entry("Настрой валик так, чтобы бёдра были надёжно зафиксированы. Возьмись за перекладину на ширине плеч или чуть шире.","Направь локти вниз и тяни перекладину перед лицом к верхней части груди, насколько удобно.","Подконтрольно верни перекладину вверх и выпрями руки, не отрываясь от сиденья.","Не тяни перекладину за голову.")
 ],
 "gym-07":[
  entry("Sit facing the low pulley with both feet on the footplates and your knees slightly bent.","Sit upright and pull the handle toward your lower ribs with your elbows close to your sides.","Reach forward again. Let your shoulder blades glide without rounding your back.","Keep your torso still instead of rocking back and forth."),
  entry("Сядь лицом к нижнему блоку, поставь обе стопы на упоры и слегка согни колени.","Сиди прямо и подтяни рукоятку к нижним рёбрам, ведя локти близко к корпусу.","Снова вытяни руки вперёд. Позволь лопаткам двигаться, не округляя спину.","Не раскачивай корпус вперёд и назад.")
 ],
 "gym-08":[
  entry("Rest your chest against the pad and plant your feet firmly. Start with the handles or dumbbells hanging below your shoulders.","Drive your elbows back until your hands are level with your torso. Keep your chest against the pad.","Lower your arms toward the floor without dropping the dumbbells or weight stack.","Do not shrug your shoulders toward your ears."),
  entry("Прижмись грудью к опоре и устойчиво поставь стопы. Рукоятки или гантели находятся под плечами.","Отведи локти назад, пока кисти не окажутся примерно на уровне корпуса. Не отрывай грудь от опоры.","Опусти руки в сторону пола подконтрольно, не бросая гантели и не роняя весовой блок.","Не поднимай плечи к ушам.")
 ],
 "gym-09":[
  entry("Support one hand on a stable bench. Plant your feet and let the dumbbell hang below your free shoulder.","Draw your elbow toward your back pocket. Keep your chest and pelvis facing the floor.","Straighten your arm until the dumbbell hangs below your shoulder again. Then change sides.","Do not rotate your torso to pull the dumbbell farther."),
  entry("Обопрись одной рукой на устойчивую скамью. Поставь стопы устойчиво и держи гантель под плечом свободной руки.","Веди локоть к заднему карману. Грудная клетка и таз остаются направлены к полу.","Выпрями руку, пока гантель снова не окажется под плечом. Затем смени сторону.","Не разворачивай корпус, чтобы поднять гантель выше.")
 ],
 "gym-10":[
  entry("Attach the rope at about eye level and step back until it is lightly taut with your arms extended.","Pull the rope ends outward toward your temples. Let your elbows move out and keep your hands apart.","Reach forward again without moving your head or chest.","Start light so you do not pull the rope down toward your chin."),
  entry("Закрепи канат примерно на уровне глаз и отойди так, чтобы при вытянутых руках он был слегка натянут.","Потяни концы каната в стороны к вискам. Локти направляй наружу, кисти держи раздельно.","Снова вытяни руки вперёд, сохраняя положение головы и грудной клетки.","Начни с небольшого веса, чтобы не тянуть канат вниз к подбородку.")
 ],
 "gym-11":[
  entry("Adjust the seat so the handles start just above shoulder level. Keep your back against the pad and both feet on the floor.","Press the handles upward, keeping your wrists above your elbows.","Lower the handles to a comfortable starting position while controlling the weight stack.","Do not arch your lower back to reach higher."),
  entry("Настрой сиденье так, чтобы рукоятки в начале были чуть выше плеч. Прижмись спиной к опоре и поставь стопы на пол.","Выжми рукоятки вверх, удерживая запястья над локтями.","Опусти рукоятки до удобного исходного положения, контролируя весовой блок.","Не прогибай поясницу, чтобы поднять рукоятки выше.")
 ],
 "gym-12":[
  entry("Sit on a stable bench and bring the dumbbells beside your shoulders. Keep your elbows slightly forward of your torso.","Press the dumbbells up. Let your hands come closer together at the top without touching.","Bring the dumbbells back out and down to shoulder height under control.","Move both dumbbells evenly and avoid flaring your ribs."),
  entry("Сядь на устойчивую скамью и подними гантели к плечам. Локти держи чуть впереди корпуса.","Выжми гантели вверх. В верхней точке сблизь кисти, не сталкивая гантели.","Плавно разведи гантели и опусти их до уровня плеч.","Веди обе гантели равномерно, не выпячивая рёбра.")
 ],
 "gym-13":[
  entry("Stand upright with the dumbbells beside your thighs and your hands in a neutral position.","With slightly bent elbows, raise your arms out and a little forward, to shoulder height or lower.","Lower your arms along the same path until your hands are beside your hips.","Lead the arc with your elbows without tipping the dumbbells."),
  entry("Встань прямо и держи гантели у бёдер, сохраняя нейтральное положение кистей.","Чуть согни локти и подними руки в стороны и немного вперёд, до уровня плеч или ниже.","Опусти руки по той же дуге, пока кисти снова не окажутся у бёдер.","Веди движение локтями, не наклоняя гантели.")
 ],
 "gym-14":[
  entry("Sit facing the pad. Set the seat so the handles are roughly at shoulder height.","Open your arms out in a wide arc with a slight bend in your elbows.","Bring the handles back together in front without lifting your chest from the pad.","Open only as far as you can keep your shoulders steady."),
  entry("Сядь лицом к опоре. Отрегулируй сиденье, чтобы рукоятки были примерно на уровне плеч.","Разведи руки в стороны по широкой дуге, слегка согнув локти.","Сведи рукоятки перед собой, не отрывая грудь от опоры.","Разводи руки только до той точки, где плечи остаются стабильными.")
 ],
 "gym-15":[
  entry("Hold two dumbbells beside your body with your palms facing forward or slightly inward.","Bend your elbows and turn your palms up as you lift. Keep your upper arms beside your torso.","Lower the dumbbells without swinging until your arms are extended.","Keep your wrists straight and do not use your hips for momentum."),
  entry("Держи две гантели по бокам, направив ладони вперёд или слегка внутрь.","Согни локти и поверни ладони вверх при подъёме. Верхние части рук остаются рядом с корпусом.","Опусти гантели без раскачки, пока руки не выпрямятся.","Держи запястья прямо и не помогай себе движением таза.")
 ],
 "gym-16":[
  entry("Hold the dumbbells like two hammers, with your palms facing each other and thumbs forward.","Bend your elbows and lift the dumbbells without turning your palms upward.","Lower the dumbbells beside your thighs while keeping the neutral grip.","Do not let your elbows drift forward."),
  entry("Держи гантели как два молотка: ладони обращены друг к другу, большие пальцы направлены вперёд.","Согни локти и подними гантели, не разворачивая ладони вверх.","Опусти гантели к бёдрам, сохраняя нейтральный хват.","Не выводи локти вперёд.")
 ],
 "gym-17":[
  entry("Attach a straight or angled handle to the low pulley and take an underhand grip. Stand close to the pulley.","Bend your elbows to bring the handle toward your chest without moving your upper arms forward.","Let the cable guide your hands back toward your thighs under control.","Stay upright rather than leaning away from the cable."),
  entry("Прикрепи прямую или изогнутую рукоятку к нижнему блоку и возьмись хватом снизу. Встань близко к тренажёру.","Сгибая локти, подтяни рукоятку к груди, не вынося верхние части рук вперёд.","Подконтрольно верни кисти к бёдрам под натяжением троса.","Сохраняй вертикальное положение, не отклоняясь назад.")
 ],
 "gym-18":[
  entry("Attach a rope or short bar to the high pulley. Keep your elbows by your torso with your forearms in front of you.","Press the handle down until your arms are almost straight. Your upper arms should barely move.","Let your forearms rise back to the start without moving your shoulders.","Do not press down with your body weight."),
  entry("Закрепи канат или короткую рукоятку на верхнем блоке. Держи локти у корпуса, а предплечья перед собой.","Нажми на рукоятку вниз, пока руки почти не выпрямятся. Верхние части рук при этом почти неподвижны.","Верни предплечья в исходное положение, не двигая плечами.","Не дави на рукоятку весом тела.")
 ],
 "gym-19":[
  entry("For the dumbbell version, sit securely, hold a light dumbbell firmly in both hands and bring it overhead.","Bend only your elbows and lower the dumbbell behind your head as far as is comfortable.","Extend your elbows up again, keeping your rib cage over your pelvis.","Do not force the range of motion. Keep your elbows pointing roughly forward."),
  entry("Для варианта с гантелью сядь устойчиво, надёжно возьми лёгкую гантель обеими руками и подними её над головой.","Сгибай только локти и подконтрольно опускай гантель за голову, насколько удобно.","Снова разогни руки вверх, удерживая грудную клетку над тазом.","Не увеличивай амплитуду через силу. Локти направлены примерно вперёд.")
 ],
 "gym-20":[
  entry("Adjust the pad and place your feet roughly hip- to shoulder-width apart on the platform. Follow the machine’s release instructions.","Let the platform or seat come toward you. Keep your knees tracking over your toes and your back and glutes against the pad.","Press back through your whole feet until your legs are almost straight.","Do not lock your knees. Stop before your pelvis starts to lift from the pad."),
  entry("Настрой опору и поставь стопы на платформу примерно на ширине таза или плеч. Соблюдай инструкцию по снятию тренажёра с фиксатора.","Плавно приблизь платформу или сиденье. Колени направляй по линии носков, спину и ягодицы не отрывай от опоры.","Оттолкнись всей стопой, пока ноги почти не выпрямятся.","Не выпрямляй колени до упора. Остановись раньше, чем таз начнёт отрываться от опоры.")
 ],
});

export const localizedGymTechniqueIds=Object.freeze(Object.keys(pairs));
export function getArenaGymTechniqueLocale(slug,language){
 if(typeof slug!=="string"||!Object.hasOwn(pairs,slug))return null;
 return language==="en"?pairs[slug][0]:language==="ru"?pairs[slug][1]:null;
}

export const arenaGymTechniqueNoteLocale=Object.freeze({
 en:{
  "gym-14":"The shoulder zone mainly represents the rear deltoid here. The infraspinatus also contributes; hand position and pull direction affect its involvement. The body map cannot show these structures separately.",
  "gym-16":"A neutral grip recruits several elbow flexors, not just the biceps. These include the brachioradialis in the forearm. The two colour levels provide a rough guide, not a measure of muscle activity.",
 },
 ru:{
  "gym-14":"Зона плеча здесь обозначает прежде всего заднюю часть дельтовидной мышцы. Подостная мышца тоже участвует; её вклад зависит от положения кистей и направления тяги. Схема не показывает эти структуры отдельно.",
  "gym-16":"При нейтральном хвате работают несколько сгибателей локтя, а не только бицепс. Среди них плечелучевая мышца предплечья. Два цвета дают общую ориентацию, а не измеряют активность мышц.",
 },
});
