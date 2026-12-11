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
 "gym-21":[
  entry("Align your knee joints with the machine’s pivot. Place the roller against the front of your shins a little above your feet.","Extend your knees to raise your lower legs. Keep your thighs on the seat.","Lower the roller without letting the weight stack slam.","Don’t kick or use momentum from your hips."),
  entry("Совмести коленные суставы с осью тренажёра. Расположи валик спереди на голенях, немного выше стоп.","Разогни колени, поднимая голени. Бёдра остаются на сиденье.","Плавно опусти валик, не давая грузам удариться друг о друга.","Не делай резких махов стопами и не помогай себе движением таза.")
 ],
 "gym-22":[
  entry("Sit with your knees aligned with the machine’s pivot. The upper pad holds your thighs, and the moving roller rests behind your lower legs.","Bend your knees and draw your heels under the seat. Keep your hips back against the pad.","Slowly straighten your knees toward the starting position.","Move from your knees, not by shifting your pelvis forward."),
  entry("Сядь так, чтобы колени были на уровне оси тренажёра. Верхний упор удерживает бёдра, подвижный валик находится сзади у голеней.","Согни колени и подтяни пятки под сиденье. Держи таз у задней опоры.","Медленно разогни колени, возвращаясь к исходному положению.","Сгибай колени, не подавая таз вперёд.")
 ],
 "gym-23":[
  entry("Lie face down and align your knees with the machine’s pivot. Place the roller behind your lower legs, just above the heels.","Bend your knees to draw your heels toward your glutes. Keep your pelvis against the pad.","Straighten your legs again under control without dropping the roller.","Don’t arch your lower back as the roller gets harder to lift."),
  entry("Ляг животом на тренажёр и совмести колени с осью вращения. Расположи валик сзади чуть выше пяток.","Согни колени и подтяни пятки к ягодицам. Таз остаётся на опоре.","Подконтрольно разогни ноги, не роняя валик.","Не прогибай поясницу, когда поднимать валик становится труднее.")
 ],
 "gym-24":[
  entry("Hold a dumbbell or kettlebell close to your chest. Plant both feet firmly with toes pointing slightly outward.","Bend your hips and knees together. Let your knees follow the direction of your toes.","Stand by pressing through both whole feet. Keep the weight close to your chest.","Go only as deep as you can keep your heels on the floor."),
  entry("Держи гантель или гирю близко к груди. Поставь стопы устойчиво, слегка развернув носки наружу.","Одновременно согни колени и тазобедренные суставы. Направляй колени по линии носков.","Встань, отталкиваясь обеими стопами целиком. Держи снаряд близко к груди.","Опускайся до той глубины, на которой пятки остаются на полу.")
 ],
 "gym-25":[
  entry("Use a rack with properly placed safety arms. Rest the bar across your upper back and take a few steps back after unracking.","Brace your torso, bend your hips and knees together, and keep pressure through your whole feet.","Straighten your hips and knees. After the set, regain a steady stance before stepping back to the hooks.","Rest the bar across your upper back, not directly on your neck."),
  entry("Работай в стойке с правильно выставленными страховочными упорами. Положи гриф на верх спины, сними его и отступи на несколько шагов.","Напряги корпус и одновременно согни колени и тазобедренные суставы, сохраняя опору на всю стопу.","Выпрямись в коленях и тазобедренных суставах. После подхода сначала встань устойчиво, затем подойди к крюкам.","Гриф лежит на верхней части спины, а не на шее.")
 ],
 "gym-26":[
  entry("Stand with the bar in front of your thighs and soften your knees.","Move your hips back and lower the bar close to your legs until you feel the backs of your thighs working.","Bring your hips forward until you stand tall again. The bar need not touch the floor.","Keep the knee angle nearly unchanged. Hinge at the hips rather than bending through your back."),
  entry("Начни стоя, удерживая штангу перед бёдрами и слегка сгибая колени.","Отведи таз назад и опускай гриф близко к ногам, пока не почувствуешь работу задней поверхности бёдер.","Подай таз вперёд и выпрямись. Гриф не обязан касаться пола.","Угол сгиба коленей почти не меняется. Наклоняйся за счёт тазобедренных суставов, а не спины.")
 ],
 "gym-27":[
  entry("Set the pad or belt over your pelvis according to the machine instructions. Place both feet on the platform and support your upper back.","Press through your feet to lift your pelvis. At the top, shoulders, hips and knees are roughly in one line.","Lower your pelvis under control and keep your feet flat on the platform.","Finish the lift before your lower back starts to arch."),
  entry("Установи подушку или ремень на таз по инструкции тренажёра. Поставь обе стопы на платформу и обопрись верхней частью спины.","Оттолкнись стопами и подними таз. Вверху плечи, таз и колени примерно на одной линии.","Подконтрольно опусти таз, оставляя стопы полностью на платформе.","Не поднимайся выше точки, в которой начинает прогибаться поясница.")
 ],
 "gym-28":[
  entry("Place the balls of your feet on the designated edge and set the support or pad according to the machine instructions.","Raise your heels without rolling inward or outward. Keep the position of your knees steady.","Lower your heels slowly back to a comfortable starting position.","Keep the knees soft on a standing machine. On a seated machine, keep your thighs under the pad."),
  entry("Поставь переднюю часть стоп на предусмотренный край и настрой опору по инструкции тренажёра.","Подними пятки, не заваливая стопы внутрь или наружу. Положение коленей не меняется.","Медленно опусти пятки до удобного исходного положения.","В тренажёре стоя не выпрямляй колени до упора, а в тренажёре сидя держи бёдра под валиком.")
 ],
 "gym-29":[
  entry("Kneel on a mat in front of the high pulley. Hold the rope ends beside your head with your hips above your knees.","Curl your torso to bring your ribs toward your pelvis. Your hands only hold the rope.","Straighten your torso again without sitting back on your heels.","Don’t tug with your neck or arms. Your torso moves the rope."),
  entry("Встань на колени на коврик перед верхним блоком. Держи концы каната у головы, таз над коленями.","Скручивай корпус, приближая рёбра к тазу. Кисти только удерживают канат.","Снова выпрями корпус, не садясь на пятки.","Не тяни шеей или руками. Канат движется за счёт работы корпуса.")
 ],
 "gym-30":[
  entry("Stand sideways to a chest-height pulley. Hold the single handle in both hands in front of your breastbone.","Press your hands straight forward. Keep your pelvis and shoulders facing forward rather than turning toward the pulley.","Bring your hands back toward your chest. Repeat with the other side facing the cable.","Start light. This exercise resists rotation; it is not a twisting movement."),
  entry("Встань боком к блоку, установленному на уровне груди. Возьми одиночную рукоятку обеими руками перед грудиной.","Выведи руки прямо вперёд. Таз и плечи направлены вперёд, не поворачивайся к блоку.","Верни кисти к груди. Затем повтори упражнение, повернувшись к блоку другим боком.","Начни с небольшого веса. Задача упражнения не повернуться, а противостоять повороту.")
 ],
 "floor-press":[
  entry("Lie on your back with two light dumbbells and both feet planted. Hold the dumbbells above your chest.","Bend your elbows, lowering your upper arms diagonally outward until they lightly touch the floor.","Press both dumbbells back up without bouncing your arms off the floor.","Keep your wrists over your elbows."),
  entry("Ляг на спину с двумя лёгкими гантелями и поставь стопы на пол. Держи гантели над грудью.","Согни локти и опусти верхние части рук по диагонали в стороны до лёгкого касания пола.","Выжми обе гантели вверх, не отбиваясь руками от пола.","Удерживай запястья над локтями.")
 ],
 "neutral-pull":[
  entry("Sit under the cable and secure your thighs beneath the pad. Hold the parallel handle with palms facing each other.","Drive your elbows downward and guide the handle diagonally toward your upper chest.","Let the handle travel upward without letting the cable lift you from the seat.","Keep your face clear by guiding the handle in front of your head."),
  entry("Сядь под верхним блоком и зафиксируй бёдра под валиком. Возьми параллельную рукоятку ладонями друг к другу.","Веди локти вниз, направляя рукоятку по диагонали к верхней части груди.","Верни рукоятку вверх, не позволяя тросу поднимать тебя с сиденья.","Веди рукоятку перед головой, не задевая лицо.")
 ],
 "cable-row-single":[
  entry("Face the low pulley with a stable stance. Take the single handle in one hand and keep your shoulders level.","Draw your elbow close to your waist and pull the handle toward your lower ribs.","Let your arm extend toward the pulley without rotating your chest, then switch sides.","You can rest your free hand on your lower ribs to check that your torso stays still."),
  entry("Встань устойчиво лицом к нижнему блоку. Возьми одиночную рукоятку одной рукой и держи плечи на одном уровне.","Веди локоть близко к талии, подтягивая рукоятку к нижним рёбрам.","Вытяни руку обратно к блоку, не поворачивая грудную клетку. Затем смени сторону.","Свободной рукой можно коснуться нижних рёбер, чтобы проверить, что корпус остаётся неподвижным.")
 ],
 "cable-lateral":[
  entry("Stand sideways to a low pulley and take the handle in the hand farther from it. Let the cable pass in front of your body.","With a slightly bent elbow, raise the arm out to the side and a little forward.","Lower the arm slowly toward your hip without letting the cable jerk your hand inward.","Do not shrug. You do not need to reach shoulder height."),
  entry("Встань боком к нижнему блоку и возьми рукоятку дальней рукой. Трос проходит перед корпусом.","Слегка согни локоть и подними руку в сторону и немного вперёд.","Медленно опусти руку к бедру, не позволяя тросу резко тянуть кисть внутрь.","Не поднимай плечо к уху. До уровня плеча поднимать руку необязательно.")
 ],
 "cable-hammer":[
  entry("Attach a rope to the low pulley and hold its ends in front of your thighs with palms facing each other.","Bend both elbows to lift the rope. Keep your palms facing each other.","Lower the rope under control without letting your shoulders tip forward.","Keep your torso upright even at the hardest point."),
  entry("Закрепи канат на нижнем блоке и держи его концы перед бёдрами ладонями друг к другу.","Согни оба локтя и подними канат. Ладони остаются обращёнными друг к другу.","Подконтрольно опусти канат, не подавая плечи вперёд.","Держи корпус вертикально даже в самой трудной точке.")
 ],
 "leg-abduction":[
  entry("Adjust the seat and outer knee pads for a comfortable position. Place both feet on the designated rests.","Press your knees outward against the pads while keeping your pelvis still.","Bring your knees back inward without letting the weights collide.","Do not use your hands to push your knees."),
  entry("Настрой сиденье и наружные упоры для коленей так, чтобы сидеть удобно. Поставь обе стопы на упоры.","Разведи колени, давя на подушки наружу, и держи таз неподвижно.","Сведи колени обратно подконтрольно, не давая грузам столкнуться.","Не помогай себе руками, надавливая на колени.")
 ],
 "cable-high-row":[
  entry("Attach a rope around shoulder height and step back until your arms extend in front of you.","Draw your elbows outward and back. Bring your hands toward your shoulders without pulling the rope up to your ears.","Guide your hands back toward the pulley while keeping a slight bend in your knees.","Do not lean back from your lower back as you pull."),
  entry("Закрепи канат примерно на уровне плеч и отойди так, чтобы руки были вытянуты перед собой.","Отведи локти в стороны и назад. Веди кисти к плечам, не поднимая канат к ушам.","Подконтрольно верни кисти к блоку и сохрани небольшой сгиб в коленях.","Во время тяги не отклоняйся назад за счёт поясницы.")
 ],
 "machine-biceps":[
  entry("Adjust the seat so your upper arms rest comfortably on the pad and your elbows align with the machine’s pivot.","Bend your elbows to raise the handle. Keep your wrists neutral.","Lower the handle steadily while keeping your upper arms on the pad.","Do not raise your shoulders as the resistance increases."),
  entry("Настрой сиденье так, чтобы верхние части рук удобно лежали на опоре, а локти совпадали с осью тренажёра.","Согни локти, поднимая рукоятку. Запястья держи в нейтральном положении.","Плавно опусти рукоятку, не отрывая верхние части рук от опоры.","Не поднимай плечи, когда сопротивление возрастает.")
 ],
 "machine-triceps":[
  entry("Adjust the seat so your upper arms rest on the pad and your elbows align comfortably with the pivot.","Extend your elbows against the machine’s resistance without lifting your upper arms off the pad.","Return by bending only your elbows, without letting the handle snap back.","Do not force your elbows straight abruptly at the end."),
  entry("Настрой сиденье так, чтобы верхние части рук лежали на опоре, а локти удобно совпадали с осью тренажёра.","Разогни локти против сопротивления, не отрывая верхние части рук от опоры.","Верни рукоятку плавно, сгибая только локти. Не давай ей резко отскочить обратно.","Не выпрямляй локти до упора резким движением.")
 ],
 "machine-seated-row":[
  entry("Adjust the seat so you can reach the handles with your arms extended without moving away from the seat or pad.","Drive your elbows back close to your sides and draw the handles toward your torso.","Let the handles move forward until your arms extend again, keeping your seated position steady.","Do not throw your body backward to pull the handles closer."),
  entry("Настрой сиденье так, чтобы доставать до рукояток вытянутыми руками, не сдвигаясь с сиденья или опоры.","Веди локти назад близко к корпусу и подтягивай рукоятки к себе.","Плавно верни рукоятки вперёд до выпрямления рук, сохраняя устойчивое положение сидя.","Не откидывай корпус назад, чтобы подтянуть рукоятки ближе.")
 ],
});

export const localizedGymTechniqueIds=Object.freeze(Object.keys(pairs));
export function getArenaGymTechniqueLocale(slug,language){
 if(typeof slug!=="string"||!Object.hasOwn(pairs,slug))return null;
 return language==="en"?pairs[slug][0]:language==="ru"?pairs[slug][1]:null;
}

export const arenaGymTechniqueNoteLocale=Object.freeze({
 en:{
  "cable-hammer":"A neutral grip on the cable also recruits several elbow flexors. The biceps zone alone does not show the brachioradialis in the forearm.",
  "gym-14":"The shoulder zone mainly represents the rear deltoid here. The infraspinatus also contributes; hand position and pull direction affect its involvement. The body map cannot show these structures separately.",
  "gym-16":"A neutral grip recruits several elbow flexors, not just the biceps. These include the brachioradialis in the forearm. The two colour levels provide a rough guide, not a measure of muscle activity.",
 },
 ru:{
  "cable-hammer":"При нейтральном хвате на блоке также работают несколько сгибателей локтя. Зона бицепса на схеме не показывает плечелучевую мышцу предплечья.",
  "gym-14":"Зона плеча здесь обозначает прежде всего заднюю часть дельтовидной мышцы. Подостная мышца тоже участвует; её вклад зависит от положения кистей и направления тяги. Схема не показывает эти структуры отдельно.",
  "gym-16":"При нейтральном хвате работают несколько сгибателей локтя, а не только бицепс. Среди них плечелучевая мышца предплечья. Два цвета дают общую ориентацию, а не измеряют активность мышц.",
 },
});
