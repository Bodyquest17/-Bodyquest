import type {HomeLanguage} from "./home-locale";

type SetCopy=readonly [reps:string,start:string,timer:string,seconds:string,cancel:string,add:string,done:string,remove:string,undo:string,sets:string,last:string];
export const arenaSetLoggerCopy={
  de:["Tatsächliche Wiederholungen","Satz starten","Zeit im Satz","Sek.","Satz-Timer abbrechen","Einen Satz hinzufügen","Satz fertig","Einen Satz abziehen","Letzten Satz zurücknehmen","Sätze","zuletzt {n} Wdh."],
  en:["Actual reps","Start set","Set time","sec","Cancel set timer","Add a set","Finish set","Remove a set","Undo last set","Sets","last: {n} reps"],
  tr:["Yapılan tekrarlar","Seti başlat","Set süresi","sn","Set sayacını iptal et","Bir set ekle","Seti bitir","Bir set çıkar","Son seti geri al","Setler","son: {n} tekrar"],
  ar:["التكرارات الفعلية","بدء المجموعة","وقت المجموعة","ث","إلغاء مؤقت المجموعة","إضافة مجموعة","إنهاء المجموعة","إزالة مجموعة","التراجع عن المجموعة الأخيرة","المجموعات","آخر عدد تكرارات: {n}"],
  fr:["Répétitions effectuées","Démarrer la série","Temps de la série","s","Annuler le chrono","Ajouter une série","Terminer la série","Retirer une série","Annuler la dernière série","Séries","dernière série : {n} rép."],
  es:["Repeticiones realizadas","Iniciar serie","Tiempo de la serie","s","Cancelar el cronómetro","Añadir una serie","Terminar serie","Quitar una serie","Deshacer la última serie","Series","última serie: {n} rep."],
  it:["Ripetizioni eseguite","Inizia la serie","Tempo della serie","s","Annulla il timer","Aggiungi una serie","Termina la serie","Rimuovi una serie","Annulla l’ultima serie","Serie","ultima serie: {n} rip."],
  pl:["Wykonane powtórzenia","Rozpocznij serię","Czas serii","s","Anuluj minutnik","Dodaj serię","Zakończ serię","Usuń serię","Cofnij ostatnią serię","Serie","ostatnio: {n} powt."],
  uk:["Виконані повторення","Почати підхід","Час підходу","с","Скасувати таймер","Додати підхід","Завершити підхід","Видалити підхід","Скасувати останній підхід","Підходи","останній: {n} повт."],
  ru:["Выполненные повторения","Начать подход","Время подхода","с","Отменить таймер","Добавить подход","Закончить подход","Удалить подход","Отменить последний подход","Подходы","последний: {n} повт."],
} as const satisfies Record<HomeLanguage,SetCopy>;
