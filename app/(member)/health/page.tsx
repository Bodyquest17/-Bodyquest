"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import {
  Droplets, Footprints, Moon, NotebookPen, Save,
  Utensils, Pill, Trash2, ChevronLeft, ChevronRight, Search, Calculator, Star, LayoutGrid, HeartPulse, BookOpen,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import type {CatalogSupplement} from "@/lib/supplement-catalog.mjs";
import type {DrinkChoice} from "@/lib/healthDrinks.mjs";
import { HealthDrinkDiary, useDrinkDiary } from "@/components/HealthDrinkDiary";
import { HydrationReminder } from "@/components/HydrationReminder";
import { HealthCoach, HealthLexicon } from "@/components/HealthLexicon";
import { HealthSupplementMicroDay } from "@/components/HealthSupplementMicros";
import {budgetFromOwnSavedSteps} from "@/lib/health-saved-step-budget.mjs";
import { HealthActivityTargets, HealthDailyMacroTargets, useActivityTarget, useDailyMacroTarget, useOwnStepBudget } from "@/components/HealthActivityTargets";
import {HealthWorkoutEstimates,useWorkoutActivity} from "@/components/HealthWorkoutEstimates";
import {canEstimateWorkout} from "@/lib/workout-activity.mjs";
import { activityBudget } from "@/lib/health-activity-targets.mjs";
import { HealthNutritionMacros, HealthNutritionSupplements, useNutritionMacros } from "@/components/HealthNutritionMacros";
import { netNutrition, resolveMacroGoals, supplementLimit } from "@/lib/health-macros.mjs";
import { HealthDailyMicros } from "@/components/HealthDailyMicros";
import {HealthPortionMicroLabel,emptyPortionMicroDraft,type PortionMicroDraft} from "@/components/HealthPortionMicroLabel";
import {foodMicrosForPortion,mealMicrosFingerprint,normalizeFoodMicroParts,mergePortionMicroLabel} from "@/lib/daily-micros.mjs";
import type {MicroAmounts} from "@/lib/supplement-micros.mjs";
import { HealthFoodPortionDetails } from "@/components/HealthFoodPortionDetails";
import { HealthPublicProductSearch } from "@/components/HealthPublicProductSearch";
import { HealthMealIdeas } from "@/components/HealthMealIdeas";
import { HealthQuickMeal } from "@/components/HealthQuickMeal";
import { HealthRecentMeals } from "@/components/HealthRecentMeals";
import {recentMealGrams, recentMeals, type DiaryMeal, type DiaryMealType } from "@/lib/healthRecentMeals.mjs";
import { foodCategories, findBasicFoods, readFoodFavorites, type BasicFood, type Food, type FoodCategory } from "@/lib/healthFoodCatalog.mjs";
import { DEFAULT_STEP_GOAL, parseStepCount } from "@/lib/healthSteps.mjs";
import { computeHealthPortion } from "@/lib/healthPortion.mjs";
import { healthGroupFor, healthGroups, resolveHealthView, type HealthView } from "@/lib/healthSections.mjs";

import { HEALTH_DAY_COPY } from "@/lib/health-day-locale";
import { HEALTH_NAVIGATION_COPY } from "@/lib/health-navigation-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

type MealType = DiaryMealType;
type Meal = DiaryMeal;
type Supplement = {
  id: string;
  name: string;
  dose: string;
  time: string;
  taken: boolean;
};
type DayData = {
  steps: number;
  waterMl: number;
  sleepMinutes: number;
  note: string;
  meals: Meal[];
  supplements: Supplement[];
};
type Goal = "Alle" | "Muskelaufbau" | "Fettabbau" | "Regeneration" | "Ausdauer" | "Gesundheit";
type SupplementCatalogItem = {
  id: string; name: string; goals: Exclude<Goal, "Alle">[];
  benefit: string; evidence: string; caution: string;
};
const CATALOG: SupplementCatalogItem[] = [
  {id:"creatine",name:"Kreatin-Monohydrat",goals:["Muskelaufbau","Regeneration"],benefit:"Unterstützt Kraft und Leistung bei kurzen, intensiven Belastungen.",evidence:"Sehr gut untersucht.",caution:"Bei Nierenerkrankungen vorher medizinisch abklären."},
  {id:"whey",name:"Whey-Protein",goals:["Muskelaufbau","Fettabbau"],benefit:"Praktische Proteinquelle, wenn die Ernährung den Bedarf nicht deckt.",evidence:"Gut belegt für die Deckung des Proteinbedarfs.",caution:"Milchprotein; Unverträglichkeiten und Allergien beachten."},
  {id:"casein",name:"Casein",goals:["Muskelaufbau"],benefit:"Langsam verdauliche Proteinquelle.",evidence:"Proteinversorgung ist wichtiger als der genaue Zeitpunkt.",caution:"Enthält Milchprotein."},
  {id:"vegan",name:"Veganes Proteinpulver",goals:["Muskelaufbau","Fettabbau"],benefit:"Ergänzt die Proteinzufuhr bei pflanzlicher Ernährung.",evidence:"Gut geeignet bei ausreichender Menge und Aminosäurequalität.",caution:"Zutaten und Allergene prüfen."},
  {id:"caffeine",name:"Koffein",goals:["Ausdauer","Muskelaufbau"],benefit:"Kann Aufmerksamkeit und Trainingsleistung kurzfristig verbessern.",evidence:"Gut untersucht.",caution:"Kann Schlaf, Puls und Angstgefühle beeinflussen; besonders bei Herzproblemen vorsichtig."},
  {id:"betaalanine",name:"Beta-Alanin",goals:["Ausdauer"],benefit:"Kann bei wiederholten intensiven Belastungen helfen.",evidence:"Mäßig bis gut für bestimmte Belastungsdauern.",caution:"Kann harmloses Kribbeln verursachen."},
  {id:"beetroot",name:"Rote-Bete-Saft / Nitrat",goals:["Ausdauer"],benefit:"Kann die Ausdauerleistung in bestimmten Situationen unterstützen.",evidence:"Gemischte bis mäßige Evidenz.",caution:"Bei Blutdruckmedikamenten Rücksprache halten."},
  {id:"electrolytes",name:"Elektrolyte",goals:["Ausdauer","Regeneration"],benefit:"Können bei langem Training und starkem Schwitzen sinnvoll sein.",evidence:"Situationsabhängig sinnvoll.",caution:"Natriumgehalt und Erkrankungen beachten."},
  {id:"carbs",name:"Kohlenhydratpulver",goals:["Ausdauer","Regeneration"],benefit:"Liefert Energie bei langen Einheiten.",evidence:"Gut belegt bei längeren Belastungen.",caution:"Nicht für jedes kurze Training erforderlich."},
  {id:"omega3",name:"Omega-3 (EPA/DHA)",goals:["Gesundheit"],benefit:"Ergänzt die Zufuhr mariner Omega-3-Fettsäuren.",evidence:"Nutzen hängt von Ernährung und Indikation ab.",caution:"Bei Blutverdünnern und vor Operationen ärztlich abklären."},
  {id:"vitd",name:"Vitamin D",goals:["Gesundheit"],benefit:"Wichtig für Knochen und normale Muskelfunktion.",evidence:"Ergänzung besonders bei nachgewiesenem Mangel sinnvoll.",caution:"Überdosierung möglich; keine Hochdosis ohne Abklärung."},
  {id:"magnesium",name:"Magnesium",goals:["Gesundheit","Regeneration"],benefit:"Trägt zur normalen Muskel- und Nervenfunktion bei.",evidence:"Zusatznutzen vor allem bei unzureichender Versorgung.",caution:"Hohe Mengen können Durchfall verursachen; bei Nierenerkrankung vorsichtig."},
  {id:"zinc",name:"Zink",goals:["Gesundheit"],benefit:"Wichtig für Immunsystem und Stoffwechsel.",evidence:"Vor allem bei Mangel relevant.",caution:"Langfristig hohe Mengen können Kupfermangel auslösen."},
  {id:"iron",name:"Eisen",goals:["Gesundheit","Ausdauer"],benefit:"Relevant für Sauerstofftransport bei Eisenmangel.",evidence:"Bei diagnostiziertem Mangel wirksam.",caution:"Nur nach Blutwerten bzw. medizinischer Empfehlung einnehmen."},
  {id:"b12",name:"Vitamin B12",goals:["Gesundheit"],benefit:"Wichtig für Nerven und Blutbildung; besonders relevant bei veganer Ernährung.",evidence:"Gut belegt zur Vermeidung/Behandlung eines Mangels.",caution:"Ursachen eines Mangels medizinisch abklären."},
  {id:"folate",name:"Folat",goals:["Gesundheit"],benefit:"Wichtig für Zellteilung und Blutbildung.",evidence:"Gut belegt bei unzureichender Versorgung.",caution:"Hohe Mengen können einen B12-Mangel verdecken."},
  {id:"calcium",name:"Calcium",goals:["Gesundheit"],benefit:"Wichtig für Knochen und Muskeln.",evidence:"Sinnvoll bei zu geringer Zufuhr.",caution:"Nicht unnötig hoch dosieren; Wechselwirkungen beachten."},
  {id:"fiber",name:"Flohsamenschalen",goals:["Gesundheit","Fettabbau"],benefit:"Ballaststoffquelle für Verdauung und Sättigung.",evidence:"Gut untersucht für Verdauung und bestimmte Blutfettwerte.",caution:"Mit ausreichend Wasser einnehmen; Abstand zu Medikamenten beachten."},
  {id:"probiotic",name:"Probiotika",goals:["Gesundheit"],benefit:"Einzelne Stämme können bei bestimmten Verdauungsproblemen helfen.",evidence:"Stamm- und indikationsabhängig.",caution:"Bei Immunsuppression vorher ärztlich abklären."},
  {id:"collagen",name:"Kollagenpeptide",goals:["Regeneration"],benefit:"Wird für Bindegewebe und Gelenke untersucht.",evidence:"Begrenzt und uneinheitlich.",caution:"Kein Ersatz für Training, Reha oder ausreichendes Gesamtprotein."},
  {id:"glucosamine",name:"Glucosamin",goals:["Regeneration"],benefit:"Wird bei Gelenkbeschwerden eingesetzt.",evidence:"Uneinheitlich; kein gesicherter Nutzen für Sportregeneration.",caution:"Wechselwirkungen, insbesondere mit Gerinnungshemmern, beachten."},
  {id:"melatonin",name:"Melatonin",goals:["Regeneration"],benefit:"Kann bei bestimmten Schlafrhythmusproblemen helfen.",evidence:"Für einzelne Schlafindikationen belegt.",caution:"Müdigkeit und Wechselwirkungen möglich; nicht pauschal empfohlen."},
  {id:"multivitamin",name:"Multivitamin",goals:["Gesundheit"],benefit:"Kann Versorgungslücken in speziellen Situationen abdecken.",evidence:"Kein allgemeiner Leistungsbonus bei guter Ernährung belegt.",caution:"Doppelte Aufnahme mehrerer Vitamine vermeiden."},
  {id:"eaa",name:"Essenzielle Aminosäuren (EAA)",goals:["Muskelaufbau"],benefit:"Liefern essenzielle Aminosäuren.",evidence:"Bei ausreichendem Gesamtprotein meist nicht zusätzlich nötig.",caution:"Kein Ersatz für eine ausgewogene Ernährung."},
  {id:"bcaa",name:"BCAA",goals:["Muskelaufbau"],benefit:"Drei verzweigtkettige Aminosäuren.",evidence:"Zusatznutzen bei ausreichendem Protein wenig überzeugend.",caution:"Vollständige Proteinquellen sind meist sinnvoller."}
];
const GOALS: Goal[] = ["Alle","Muskelaufbau","Fettabbau","Regeneration","Ausdauer","Gesundheit"];

const EMPTY = (): DayData => ({
  steps: 0, waterMl: 0, sleepMinutes: 0, note: "",
  meals: [], supplements: [],
});
const MEAL_TYPES: MealType[] = ["Frühstück", "Mittagessen", "Abendessen", "Snacks"];
const WATER_GOAL = 2500;
const SLEEP_GOAL = 480;
const fieldClass = "min-w-0 w-full rounded-xl border border-white/20 bg-transparent p-3";
function localDate() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function shiftDate(day: string, offset: number) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function percent(value: number, goal: number) {
  return Math.min(100, Math.max(0, Math.round((value / goal) * 100)));
}
function safeNumber(value: unknown, max = 1000000) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
}
function normalize(raw: unknown): DayData {
  if (!raw || typeof raw !== "object") return EMPTY();
  const p = raw as Partial<DayData>;
  return {
    steps: safeNumber(p.steps, 200000),
    waterMl: safeNumber(p.waterMl, 100000),
    sleepMinutes: safeNumber(p.sleepMinutes, 1440),
    note: typeof p.note === "string" ? p.note : "",
    meals: Array.isArray(p.meals) ? p.meals.filter((x): x is Meal =>
      !!x && typeof x.id === "string" && typeof x.name === "string" &&
      MEAL_TYPES.includes(x.type)
    ).map(x => ({
      ...x, kcal: safeNumber(x.kcal), protein: safeNumber(x.protein),
      carbs: safeNumber(x.carbs), fat: safeNumber(x.fat),
      foodMicroParts:normalizeFoodMicroParts(x.foodMicroParts),
    })) : [],
    supplements: Array.isArray(p.supplements) ? p.supplements.filter((x): x is Supplement =>
      !!x && typeof x.id === "string" && typeof x.name === "string"
    ).map(x => ({ ...x, taken: Boolean(x.taken) })) : [],
  };
}
function ProgressBar({ value, goal, label }: { value: number; goal: number; label: string }) {
  const pct = percent(value, goal);
  return (
    <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10"
      role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}
function format(n: number, precision=1) {
  return n.toLocaleString("de-DE", { maximumFractionDigits: precision });
}

// Integrierte Basiswerte pro 100 g (ungefähre Durchschnittswerte, keine Markenangaben).
// Funktioniert auch, wenn der externe Produktdienst nicht erreichbar ist.
const groupIcons = {overview:LayoutGrid,nutrition:Utensils,daily:HeartPulse,knowledge:BookOpen} as const;

function focusHealthHeading(view:HealthView) {
  const panel = document.getElementById(view);
  const heading = panel?.matches("h2") ? panel : panel?.querySelector("h2");
  if (!(heading instanceof HTMLElement) || heading.closest("[hidden]")) return;
  heading.focus({preventScroll:true});
  heading.scrollIntoView({block:"nearest",inline:"nearest"});
}

export default function HealthPage() {
  const { language, direction } = useBodyQuestLocale();
  const navigation = HEALTH_NAVIGATION_COPY[language];
  const [diaryLabel, todayLabel, chooseDateLabel, goToTodayLabel, previousDayLabel, diaryDateLabel, nextDayLabel, overviewLabel] = HEALTH_DAY_COPY[language];
  const [view,setView] = useState<HealthView>("health-overview");
  const [workoutEstimateOpen,setWorkoutEstimateOpen]=useState(false);
  const [barcodeShortcut,setBarcodeShortcut]=useState(0);
  const pendingHeading = useRef<HealthView|null>(null);
  useEffect(() => {
    if (pendingHeading.current !== view) return;
    pendingHeading.current = null;
    focusHealthHeading(view);
  },[view]);
  const currentGroup = healthGroupFor(view);
  useEffect(() => {
    const sync = () => {
      const hash=window.location.hash;
      setView(resolveHealthView(hash));
      setWorkoutEstimateOpen(hash==="#health-workout-calories");
      if(hash==="#health-food-search"||hash==="#health-food-picker"||hash==="#health-barcode"){
        setMealFormOpen(true);
        setFoodPickerOpen(true);
        if(hash==="#health-barcode"){setFavoritesOnly(false);setBarcodeShortcut(v=>v+1);}
      }
    };
    sync();
    window.addEventListener("hashchange",sync);
    window.addEventListener("popstate",sync);
    return () => {
      window.removeEventListener("hashchange",sync);
      window.removeEventListener("popstate",sync);
    };
  },[]);

  function chooseView(event:MouseEvent<HTMLAnchorElement>, next:HealthView) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (window.location.hash !== `#${next}`) window.history.pushState(null,"",`#${next}`);
    if (next === view) {
      focusHealthHeading(view);
      return;
    }
    pendingHeading.current = next;
    setView(next);
  }

  const { loading, error, user, profile } = useProfile({ requireOnboarding: true });
  const stepGoalKey = user ? `bodyquest-step-goal:${user.id}` : "";
  const [storedGoal,setStoredGoal] = useState<{key:string; value:number}|null>(null);
  const [goalInput,setGoalInput] = useState("");
  const [stepGoalStatus,setStepGoalStatus] = useState("");
  const stepGoal = storedGoal?.key===stepGoalKey ? storedGoal.value : DEFAULT_STEP_GOAL;

  useEffect(() => {
    if (!stepGoalKey) return;
    let value=DEFAULT_STEP_GOAL;
    try {
      value = parseStepCount(localStorage.getItem(stepGoalKey) ?? "") || DEFAULT_STEP_GOAL;
    } catch { /* use the existing default if browser storage is blocked */ }
    setStoredGoal({key:stepGoalKey,value});
    setGoalInput(String(value));
    setStepGoalStatus("");
  },[stepGoalKey]);

  function saveStepGoal() {
    if (!stepGoalKey) return;
    const value = parseStepCount(goalInput);
    if (!value) {
      setStepGoalStatus("Gib ein Schrittziel von 1 bis 200.000 ein.");
      return;
    }
    try {
      localStorage.setItem(stepGoalKey,String(value));
      setStoredGoal({key:stepGoalKey,value});
      setGoalInput(String(value));
      setStepGoalStatus("Schrittziel auf diesem Gerät gespeichert.");
    } catch { setStepGoalStatus("Das Schrittziel konnte auf diesem Gerät nicht gespeichert werden."); }
  }
  const [sex, setSex] = useState<"male" | "female">("male");
  const [activity, setActivity] = useState("1.375");
  const [goalMode, setGoalMode] = useState<"lose" | "maintain" | "gain">("maintain");
  const [creditSteps, setCreditSteps] = useState(false);
  const [foodCategory, setFoodCategory] = useState<FoodCategory>("all");
  const [foodQuery, setFoodQuery] = useState("");
  const [foodCount, setFoodCount] = useState(4);
  const foodPicker = useRef<HTMLDetailsElement>(null);
  const [foodPickerOpen,setFoodPickerOpen]=useState(false);
  const pendingFoodSelection = useRef(false);
  useEffect(() => {
    if (view !== "health-food" || !pendingFoodSelection.current) return;
    pendingFoodSelection.current = false;
    const heading = foodPicker.current?.querySelector<HTMLElement>("#health-food-picker");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [view]);
  const favoriteKey = user ? `bodyquest-food-favorites:${user.id}` : "";
  const [storedFavorites, setStoredFavorites] = useState<{ key: string; names: string[] } | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteNotice, setFavoriteNotice] = useState("");
  const favoritesReady = Boolean(favoriteKey && storedFavorites?.key === favoriteKey);
  const favoriteNames = storedFavorites?.key === favoriteKey ? storedFavorites.names : [];
  const foodMatches = useMemo(()=>findBasicFoods(foodCategory,foodQuery),[foodCategory,foodQuery]);
  const localFoods = favoritesOnly?foodMatches.filter(food=>favoriteNames.includes(food.name)):foodMatches;

  useEffect(() => {
    setFavoritesOnly(false);
    setFavoriteNotice("");
    if (!favoriteKey) { setStoredFavorites(null); return; }
    try {
      setStoredFavorites({ key: favoriteKey, names: readFoodFavorites(localStorage.getItem(favoriteKey)) });
    } catch {
      setStoredFavorites(null);
      setFavoriteNotice("Dieser Browser erlaubt keine dauerhaften Favoriten.");
    }
  }, [favoriteKey]);

  function toggleFoodFavorite(name: string) {
    if (!favoritesReady) return;
    try {
      const current = readFoodFavorites(localStorage.getItem(favoriteKey));
      const wasFavorite = current.includes(name);
      const names = wasFavorite ? current.filter(item => item !== name) : [...current, name];
      localStorage.setItem(favoriteKey, JSON.stringify(names));
      setStoredFavorites({ key: favoriteKey, names });
      setFavoriteNotice(wasFavorite ? `${name} aus Favoriten entfernt.` : `${name} als Favorit gespeichert.`);
    } catch {
      setFavoriteNotice("Favorit konnte nicht in diesem Browser gespeichert werden.");
    }
  }
  const [lexiconSupplement,setLexiconSupplement]=useState<{item?:CatalogSupplement;rev:number}>({rev:0});
  const [lexiconDrink,setLexiconDrink]=useState<{product?:DrinkChoice;manualName?:string;rev:number}>({rev:0});
  const [chosenFood, setChosenFood] = useState<Food | null>(null);
  const [mealFormOpen, setMealFormOpen] = useState(false);
  const [foodGrams, setFoodGrams] = useState("100");
  const portion = computeHealthPortion(chosenFood, foodGrams);
  const [customTarget, setCustomTarget] = useState<number | null>(null);
  useEffect(() => {
    try {
      const settings = JSON.parse(localStorage.getItem("bodyquest-nutrition-settings") || "{}");
      if (settings.sex === "male" || settings.sex === "female") setSex(settings.sex);
      if (["1.2","1.375","1.55","1.725"].includes(settings.activity)) setActivity(settings.activity);
      if (["lose","maintain","gain"].includes(settings.goalMode)) setGoalMode(settings.goalMode);
      setCreditSteps(settings.creditSteps === true);
    } catch { /* default settings */ }
  }, []);
  useEffect(() => {
    localStorage.setItem("bodyquest-nutrition-settings", JSON.stringify({sex,activity,goalMode,creditSteps}));
  }, [sex,activity,goalMode,creditSteps]);
  useEffect(() => { setCustomTarget(null); }, [profile?.calorie_target]);
  async function saveCalorieTarget() {
    if (!user || !hasBodyData || suggested < 1000 || suggested > 6000) {
      setMessage("Bitte zuerst Alter, Größe und Gewicht im Profil ergänzen."); return;
    }
    const { error } = await getSupabase().from("profiles").update({ calorie_target: suggested }).eq("id", user.id);
    if (error) setMessage(`Kalorienziel konnte nicht gespeichert werden: ${error.message}`);
    else { setCustomTarget(suggested); setMessage("Kalorienziel im Profil gespeichert."); }
  }
  function clearFoodSearch(){setFoodCount(4);}
  function chooseFood(food: Food | null) {
    setChosenFood(food);
    setFoodGrams(String(food && "portionGrams" in food && Number.isFinite(food.portionGrams) ? food.portionGrams : 100));
  }
  function chooseLexiconFood(event: MouseEvent<HTMLAnchorElement>, food: BasicFood) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    clearFoodSearch();
    setFoodCategory(food.category);
    setFoodQuery(food.name);
    setFavoritesOnly(false);
    chooseFood(food);
    pendingFoodSelection.current = true;
    setMealFormOpen(true);
    setFoodPickerOpen(true);
    chooseView(event, "health-food");
  }
  function chooseLexiconDrink(event:MouseEvent<HTMLAnchorElement>, drink?:DrinkChoice) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    setLexiconDrink(prev=>({product:drink,rev:prev.rev+1}));
    chooseView(event,"health-water");
  }
  function fillMeal(meal: Omit<Meal, "id">) {
    setMealLabelDraft(null);
    const parts=normalizeFoodMicroParts(meal.foodMicroParts);
    setMealMicroDraft(parts.length?{key:ownerId+":"+date,signature:mealMicrosFingerprint(meal),parts}:null);
    setMealType(meal.type);
    setMealName(meal.name.slice(0, 120));
    setMealAmount(meal.amount);
    setMealKcal(String(meal.kcal));
    setMealProtein(String(meal.protein));
    setMealCarbs(String(meal.carbs));
    setMealFat(String(meal.fat));
    setMessage("Werte ins Formular übernommen. Prüfe sie, bevor du die Mahlzeit speicherst.");
    setMealFormOpen(true);
    requestAnimationFrame(() => document.getElementById("health-meal-name")?.focus());
  }

  function useFood() {
    if (!chosenFood || !portion) return;
    const values=foodMicrosForPortion(chosenFood,portion.grams);
    fillMeal({ ...portion, name: chosenFood.name, type: mealType, amount: portion.grams.toLocaleString("de-DE",{maximumFractionDigits:3}) + " g",
      ...(Object.keys(values).length?{foodMicroParts:[values]}:{}) });
  }

  const [date, setDate] = useState("");
  const [data, setData] = useState<DayData>(EMPTY);
  const [stepsInput, setStepsInput] = useState("");
  const [sleepHours, setSleepHours] = useState("");
  const [sleepMins, setSleepMins] = useState("");
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [mealType, setMealType] = useState<MealType>("Frühstück");
  const [mealLabelDraft,setMealLabelDraft]=useState<{key:string;draft:PortionMicroDraft}|null>(null);
  const [mealMicroDraft, setMealMicroDraft] = useState<{key:string;signature:string;parts:MicroAmounts[]}|null>(null);
  const [mealName, setMealName] = useState("");
  const [mealAmount, setMealAmount] = useState("");
  const [mealKcal, setMealKcal] = useState("");
  const [mealProtein, setMealProtein] = useState("");
  const [mealCarbs, setMealCarbs] = useState("");
  const [mealFat, setMealFat] = useState("");
  const [suppSearch, setSuppSearch] = useState("");
  const [suppGoal, setSuppGoal] = useState<Goal>("Alle");
  const [suppSelected, setSuppSelected] = useState<string | null>(null);
  const [suppName, setSuppName] = useState("");
  const [suppDose, setSuppDose] = useState("");
  const [suppTime, setSuppTime] = useState("");
  const weight = Number(profile?.weight_kg);
  const height = Number(profile?.height_cm);
  const age = Number(profile?.age);
  const hasBodyData = weight > 0 && height > 0 && age > 0;
  const bmr = hasBodyData ? 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161) : 0;
  const maintenance = Math.round(bmr * Number(activity));
  const suggested = maintenance + (goalMode === "lose" ? -400 : goalMode === "gain" ? 250 : 0);
  const savedTarget = Number(profile?.calorie_target) > 0 ? Number(profile?.calorie_target) : 0;
  const dailyTarget = customTarget ?? savedTarget;
  const ownerId = user?.id ?? "";
  const dayActivity = useActivityTarget(ownerId,date);
  const workoutDiary=useWorkoutActivity(ownerId,date);
  const firstStepFeature=process.env.NEXT_PUBLIC_BODYQUEST_FIRST_STEP_BUDGET==="1";
  const stepBudget=useOwnStepBudget(firstStepFeature?ownerId:"",date);
  const firstStep=Boolean(stepBudget.choice);
  const trackedSteps=firstStep?(stepBudget.steps?.count??0):data.steps;
  const workoutsForBudget=canEstimateWorkout(age,weight)?workoutDiary.value:null;
  const activeBudget=firstStep
    ?budgetFromOwnSavedSteps({owner:ownerId,day:date,baseline:dailyTarget,steps:stepBudget.steps,choice:stepBudget.choice,manual:dayActivity.value,workouts:workoutsForBudget})
    :activityBudget(dailyTarget,data.steps,creditSteps,dayActivity.value,workoutsForBudget);
  const {goals:macroGoalStore,supplements:nutritionSupplementStore,microGoals}=useNutritionMacros(ownerId,date);
  const renderSupplementDiary=(fromLexicon=false)=> (<HealthNutritionSupplements key={"food-supplements:"+ownerId+":"+date+":"+(fromLexicon?lexiconSupplement.rev:0)}
          owner={ownerId} date={date} initial={fromLexicon?lexiconSupplement.item:undefined} entries={nutritionSupplementStore.value}
          ready={nutritionSupplementStore.ready}
          onAdd={entry=>{
            let appended=false;
            const saved=nutritionSupplementStore.write(last=>{
              if(last.length>=supplementLimit)return last;
              appended=true;
              return [...last,entry];
            });
            return saved&&appended;
          }}
          onRemove={id=>nutritionSupplementStore.write(last=>last.filter(entry=>entry.id!==id))} />);
  const drinkDiary=useDrinkDiary(ownerId,date,view==="health-water");
  const ownMeals=useMemo(()=>ownerId?data.meals.filter(meal=>meal.ownerId===ownerId):[],[data.meals,ownerId]);
  const drinkNutrition=drinkDiary.entries.flatMap(entry=>entry.nutrition?[entry.nutrition]:[]);
  const drinkTotals=netNutrition(drinkNutrition,[]);
  const hydrationMl=data.waterMl+drinkDiary.entries.reduce((sum,entry)=>sum+entry.ml,0);
  const nutritionTotals = netNutrition(
    [...data.meals.filter(meal=>!meal.ownerId||meal.ownerId===ownerId),...drinkNutrition], nutritionSupplementStore.value,
  );
  const dayMacros = useDailyMacroTarget(ownerId,date);
  const usualMacroTargets = resolveMacroGoals(macroGoalStore.value,activeBudget.macroBase);
  const eaten = nutritionTotals.kcal;
  const remaining = activeBudget.budget - eaten;


  const openDiaryDay = useCallback((nextDay: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDay) || nextDay > localDate()) return;
    if (shiftDate(nextDay, 0) !== nextDay || nextDay === date) return;
    setDate(nextDay);
    try {
      const stored = localStorage.getItem(`bodyquest-health:${nextDay}`);
      setData(stored ? normalize(JSON.parse(stored)) : EMPTY());
      setMessage("");
    } catch {
      setData(EMPTY());
      setMessage("Gespeicherte Daten konnten nicht geladen werden.");
    }
    setStepsInput("");
    setSleepHours("");
    setSleepMins("");
    setReady(true);
  }, [date]);
  useEffect(() => {
    if (profile?.onboarding_done && !ready) openDiaryDay(localDate());
  }, [profile?.onboarding_done, ready, openDiaryDay]);

  const today = localDate();
  const [recent,setRecent] = useState<{owner:string; meals:Meal[]}>({owner:"",meals:[]});
  useEffect(() => {
    if (!ready || !ownerId || view!=="health-food") return;
    const days = Array.from({length:7},(_,i) => {
      const day=shiftDate(today,-i);
      try {
        const raw=JSON.parse(localStorage.getItem(`bodyquest-health:${day}`)||"null");
        return raw?.meals;
      } catch { return []; }
    });
    setRecent({owner:ownerId,meals:recentMeals(days,ownerId)});
  },[ownerId,today,ready,data,date,view]);

  function save(next: DayData, onlyIfStored = false) {
    if(!onlyIfStored) setData(next);
    try {
      localStorage.setItem(`bodyquest-health:${date}`, JSON.stringify(next));
      if(onlyIfStored) setData(next);
      setMessage("Auf diesem Gerät gespeichert.");
      return true;
    } catch {
      setMessage("Speichern fehlgeschlagen. Bitte Browser-Speicher prüfen.");
      return false;
    }
  }
  function saveSteps() {
    const n = parseStepCount(stepsInput);
    if (n === null) {
      setMessage("Bitte eine gültige Schrittzahl von 0 bis 200.000 eingeben.");
      return;
    }
    if(firstStep){
      if(!stepBudget.ready||!stepBudget.saveSteps(n)){
        setMessage("Nicht gespeichert. Die bisherige Schrittzahl bleibt.");
        return;
      }
      setMessage("Schritte auf diesem Gerät für dein Konto gespeichert.");
    } else save({ ...data, steps: n });
    setStepsInput("");
  }
  function saveSleep() {
    const h = Number(sleepHours || "0");
    const m = Number(sleepMins || "0");
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 24 || m < 0 || m > 59 || h * 60 + m > 1440) {
      setMessage("Bitte eine gültige Schlafdauer eingeben.");
      return;
    }
    save({ ...data, sleepMinutes: h * 60 + m });
  }
  const unchangedMealMicros=mealMicroDraft?.key===ownerId+":"+date&&mealMicroDraft.signature===mealMicrosFingerprint({
    name:mealName,amount:mealAmount,kcal:mealKcal,protein:mealProtein,carbs:mealCarbs,fat:mealFat,
  })?mealMicroDraft.parts:undefined;
  const mealLabelKey=JSON.stringify([ownerId,date,mealName.trim(),mealAmount.trim()]);
  const mealLabel=mealLabelDraft?.key===mealLabelKey?mealLabelDraft.draft:emptyPortionMicroDraft;
  const mealLabelGrams=/^ca\./i.test(mealAmount.trim())?null:recentMealGrams(mealAmount);
  const mergedMealMicros=mergePortionMicroLabel(unchangedMealMicros,mealLabel.fields,mealLabel.basis,mealLabelGrams);
  function addMeal() {
    if (!mealName.trim()) {
      setMessage("Bitte ein Lebensmittel oder Gericht eingeben.");
      return;
    }
    const raw = [mealKcal, mealProtein, mealCarbs, mealFat];
    if (raw.some(x => x.trim() === "" || !Number.isFinite(Number(x)) || Number(x) < 0 || Number(x) > 100000)) {
      setMessage("Bitte gültige Kalorien und Makros eingeben (auch 0 ist erlaubt).");
      return;
    }
    if(mergedMealMicros===null)return;
    const meal: Meal = {
      id: crypto.randomUUID(), type: mealType, name: mealName.trim(), ownerId: ownerId || undefined,
      amount: mealAmount.trim(), kcal: Number(mealKcal),
      protein: Number(mealProtein), carbs: Number(mealCarbs), fat: Number(mealFat),
      ...(mergedMealMicros.length?{foodMicroParts:mergedMealMicros}:{}),
    };
    if(!save({ ...data, meals: [...data.meals, meal] },true))return;
    setMealLabelDraft(null);setMealMicroDraft(null);setMealName(""); setMealAmount(""); setMealKcal("");
    setMealProtein(""); setMealCarbs(""); setMealFat("");
  }
  const matchingSupplements = CATALOG.filter(s =>
    (suppGoal === "Alle" || s.goals.includes(suppGoal)) &&
    `${s.name} ${s.benefit}`.toLocaleLowerCase("de").includes(suppSearch.toLocaleLowerCase("de"))
  );
  function selectSupplement(item: (typeof CATALOG)[number]) {
    setSuppSelected(item.id);
    setSuppName(item.name);
    setMessage(`${item.name} ausgewählt. Angaben prüfen und unten hinzufügen.`);
  }
  function addSupplement() {
    if (!suppName.trim()) {
      setMessage("Bitte den Namen des Supplements eingeben.");
      return;
    }
    save({
      ...data,
      supplements: [...data.supplements, {
        id: crypto.randomUUID(), name: suppName.trim(),
        dose: suppDose.trim(), time: suppTime, taken: false,
      }],
    });
    setSuppName(""); setSuppDose(""); setSuppTime(""); setSuppSelected(null);
  }

  if (error) return <p role="alert" className="text-red-400">Dein Tagebuch konnte nicht geöffnet werden. Lade die Seite neu.</p>;
  if (loading || !profile?.onboarding_done || !ready) return <p role="status" className="text-muted">Health wird geladen …</p>;
  const isCurrentDay = date === localDate();
  const diaryDate = new Date(`${date}T12:00:00`);
  const diaryLocale = `${language}-u-ca-gregory`;
  const summaryDate = diaryDate.toLocaleDateString(diaryLocale,{day:"numeric",month:"long"});
  const shortDate = diaryDate.toLocaleDateString(diaryLocale,{weekday:"short",day:"numeric",month:"short"});
  const wholeNumber = new Intl.NumberFormat(language);
  const fraction = new Intl.NumberFormat(language,{maximumFractionDigits:1});

  return (
    <div className="grid gap-5">
      <header className="grid gap-1" lang={language} dir={direction}>
        <p className="text-xs font-bold uppercase tracking-widest text-accent">BodyQuest</p>
        <h1 className="font-display text-3xl font-bold">{navigation.title}</h1>
        <p className="text-sm text-muted">{navigation.subtitle}</p>
      </header>
      <nav className="grid grid-cols-2 gap-2" aria-label={navigation.topics} lang={language} dir={direction} data-bodyquest-health-topics>
        {healthGroups.map(group => {
          const Icon=groupIcons[group.id];
          const target=group.views[0][0];
          const active=group.id===currentGroup.id;
          return <a key={group.id} href={`#${target}`} onClick={event=>chooseView(event,target)}
            aria-current={active?"location":undefined}
            className={`grid min-h-16 min-w-0 content-start gap-1 rounded-xl border p-2.5 text-start motion-safe:transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${active?"border-accent/70 bg-accent/10":"border-accent/20 bg-surface hover:border-accent/55"}`}>
            <span className={`flex items-center gap-1.5 text-sm font-bold ${active?"text-accent":""}`}><Icon size={16} aria-hidden="true" className="shrink-0 text-accent" /><span className="min-w-0 break-words">{navigation.groups[group.id][0]}</span></span>
            <span className="text-xs leading-tight text-muted">{navigation.groups[group.id][1]}</span>
          </a>;
        })}
      </nav>
      {currentGroup.views.length > 1 && <nav className="flex flex-wrap gap-1.5" aria-label={navigation.sections} lang={language} dir={direction}>
        {currentGroup.views.map(([id])=><a key={id} href={`#${id}`} onClick={event=>chooseView(event,id)} aria-current={view===id?"location":undefined}
          className={`${view===id?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-xs`}>{navigation.views[id]}</a>)}
      </nav>}
      {currentGroup.id!=="knowledge"&&<details className="rounded-xl border border-accent/20 px-2" lang={language} dir={direction} data-bodyquest-health-diary>
        <summary className="min-h-11 cursor-pointer px-2 py-3 text-sm font-semibold">{diaryLabel} · {isCurrentDay?todayLabel:summaryDate}</summary>
        <div className="grid gap-2 rounded-xl border border-white/10 p-2" role="group" aria-label={chooseDateLabel}>
          <div className="flex items-center justify-between gap-2 px-1 max-[380px]:flex-wrap">
            <div role="status" className="min-w-0 text-sm font-semibold"><time dateTime={date}>
              {isCurrentDay ? `${todayLabel} · ` : ""}{shortDate}
            </time></div>
            <button type="button" className="btn-ghost min-h-11 shrink-0 px-3 text-sm" disabled={isCurrentDay}
              onClick={() => openDiaryDay(localDate())}>{goToTodayLabel}</button>
          </div>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="btn-ghost min-h-11 px-2" aria-label={previousDayLabel} onClick={() => openDiaryDay(shiftDate(date, -1))}><ChevronLeft className={direction==="rtl"?"rotate-180":undefined} aria-hidden="true" /></button>
            <label className="min-w-0 text-sm font-semibold">
              <span className="sr-only">{diaryDateLabel}</span>
              <input type="date" value={date} max={localDate()} onChange={e => openDiaryDay(e.target.value)}
                className="min-h-11 w-full max-w-[160px] bg-transparent text-center" dir="ltr" />
            </label>
            <button type="button" className="btn-ghost min-h-11 px-2" aria-label={nextDayLabel}
              disabled={date >= localDate()} onClick={() => openDiaryDay(shiftDate(date, 1))}><ChevronRight className={direction==="rtl"?"rotate-180":undefined} aria-hidden="true" /></button>
          </div>
        </div>
      </details>}
      {message && <p role="status" className="text-sm text-accent">{message}</p>}
      <div hidden={view!=="health-overview"}><section id="health-overview" className="card space-y-3" aria-labelledby="health-overview-title" lang={language} dir={direction}>
        <h2 id="health-overview-title" tabIndex={-1} className="scroll-m-4 font-display text-xl font-semibold">{overviewLabel}</h2>
        <div className="grid grid-cols-2 gap-2">
          {([
            ["health-food",navigation.views["health-calories"],`${fraction.format(eaten)} kcal`,Utensils],
            ["health-water",navigation.views["health-water"],`${new Intl.NumberFormat(language,{maximumFractionDigits:3}).format(hydrationMl/1000)} L`,Droplets],
            ["health-steps",navigation.views["health-steps"],wholeNumber.format(trackedSteps),Footprints],
            ["health-sleep",navigation.views["health-sleep"],`${wholeNumber.format(Math.floor(data.sleepMinutes/60))} h ${wholeNumber.format(data.sleepMinutes%60)} min`,Moon],
          ] as const).map(([id,label,value,Icon]) => <a key={id} href={`#${id}`} onClick={event=>chooseView(event,id)} className="min-w-0 rounded-xl border border-accent/20 bg-accent/5 p-2.5 hover:border-accent/60 focus-visible:outline focus-visible:outline-accent">
            <span className="flex items-center gap-1.5 text-xs text-muted"><Icon size={15} aria-hidden="true" className="shrink-0 text-accent" /><span className="min-w-0 break-words">{label}</span></span>
            <span className="mt-1 block break-words text-base font-semibold tabular-nums"><bdi>{value}</bdi></span>
          </a>)}
        </div>
      </section></div>
      <div hidden={view!=="health-coach"}><HealthCoach /></div>

      <div hidden={view!=="health-food"}>
      <section className="card grid gap-4" data-bodyquest-food-overview-compact>
        <h2 id="health-food" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Utensils className="text-accent" /> Ernährung</h2>
        <a href="#health-barcode" className="btn-ghost inline-flex min-h-11 w-fit items-center text-sm" onClick={event=>{
          if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
          event.preventDefault();
          if(window.location.hash!=="#health-barcode")window.history.pushState(null,"","#health-barcode");
          setMealFormOpen(true);setFoodPickerOpen(true);setFavoritesOnly(false);setBarcodeShortcut(v=>v+1);
        }}>Zum Barcode-Scanner</a>
        <Link href="/pro-tipps" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
          Pro-Tipp: Mimouns Geheimtipps
        </Link>
        <HealthNutritionMacros key={"macros:"+ownerId} total={nutritionTotals} goals={macroGoalStore.value}
          baseCalories={activeBudget.macroBase} calorieTarget={activeBudget.budget} age={age} dayTargets={dayMacros.value??{}}
          ready={macroGoalStore.ready} onSaveGoals={next=>macroGoalStore.write(()=>next)} />
        {drinkDiary.entries.length>0&&<a href="#health-water" onClick={event=>chooseView(event,"health-water")}
          className="min-h-11 content-center text-sm text-accent underline underline-offset-4">
          {drinkNutrition.length>0
            ? `Getränke: ${format(drinkTotals.kcal)} kcal aus bekannten Nährwerten sind bereits eingerechnet.`
            : "Getränke erfasst, aber keine Getränkenährwerte bekannt."}
        </a>}
        {drinkDiary.entries.some(entry=>entry.upper?.length)&&<p className="text-xs text-muted">Bei „kleiner als“ im Getränketagebuch wird die Obergrenze in den Tageswerten mitgerechnet.</p>}
        {dailyTarget>0&&<a href="#health-calories" onClick={event=>chooseView(event,"health-calories")} className="min-h-11 content-center text-sm text-accent underline underline-offset-4">Kalorienziel für diesen Tag anpassen</a>}
        {dailyTarget<=0&&<a href="#health-calories" onClick={event=>chooseView(event,"health-calories")}
          className="min-h-11 content-center text-sm text-accent underline underline-offset-4">Kalorienziel im Kaloriencoach festlegen</a>}
        {view==="health-food"&&<HealthDailyMicros key={"micro:"+ownerId+":"+date} meals={ownMeals} drinks={drinkDiary.entries}
          supplements={nutritionSupplementStore.value} age={age} goals={microGoals.value}
          ready={ready&&nutritionSupplementStore.ready&&drinkDiary.ready} goalsReady={microGoals.ready}
          onSaveGoals={next=>microGoals.write(()=>next)}/>}
        {view==="health-food"&&renderSupplementDiary()}
        {ownerId&&<HealthRecentMeals key={"recent-meals:"+ownerId+":"+date} meals={recent.owner===ownerId?recent.meals:[]} date={date} today={today}
          onSave={meal=>save({...data,meals:[...data.meals,{...meal,id:crypto.randomUUID(),ownerId}]},true)} />}
        <HealthQuickMeal key={date} type={mealType} onType={setMealType} save={(name, totals,ingredients) => {
          const {grams,...nutrients} = totals;
          const foodMicroParts=ingredients.map(({food,grams})=>foodMicrosForPortion(food,computeHealthPortion(food,grams)?.grams));
          return save({...data, meals:[...data.meals,{...nutrients,id:crypto.randomUUID(),type:mealType,ownerId:ownerId || undefined,name,foodMicroParts,amount:`ca. ${format(grams)} g`}]},true);
        }} />
        <details className="rounded-xl border border-accent/20 p-3" open={mealFormOpen} onToggle={event => setMealFormOpen(event.currentTarget.open)}>
          <summary className="cursor-pointer font-semibold">Mahlzeit hinzufügen oder bearbeiten</summary>
          <div className="mt-3 grid gap-2">
        <details ref={foodPicker} open={foodPickerOpen} onToggle={event=>setFoodPickerOpen(event.currentTarget.open)} className="rounded-xl border border-accent/20 p-3">
          <summary className="cursor-pointer font-semibold">Katalog und Barcode</summary>
        <div className="mt-3 grid gap-3" aria-labelledby="health-food-picker">
          <h3 id="health-food-picker" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 font-semibold"><Search size={18} aria-hidden="true" /> Lebensmittelkatalog</h3>
          {favoritesReady && <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="button" className={`${favoritesOnly ? "btn-primary" : "btn-ghost"} min-h-11 px-3 text-sm`}
              aria-pressed={favoritesOnly} onClick={() => { setFavoritesOnly(value => !value); setFoodCount(4); }}>
              <Star size={16} aria-hidden="true" /> Nur Favoriten ({favoriteNames.length})
            </button>
            <span className="text-xs text-muted">Nur in diesem Browser</span>
          </div>}
          {favoriteNotice && <p role="status" className="text-xs text-muted">{favoriteNotice}</p>}
          <label htmlFor="health-food-category" className="text-sm font-semibold">Kategorie</label>
          <select id="health-food-category" className={fieldClass + " bg-surface"} value={foodCategory}
            onChange={event => { setFoodCategory(event.target.value as FoodCategory); clearFoodSearch(); chooseFood(null); }}>
            {Object.entries(foodCategories).map(([id,label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <label htmlFor="health-food-search" className="text-sm font-semibold">Lebensmittel suchen</label>
          <input id="health-food-search" className={fieldClass} type="search" maxLength={100} value={foodQuery}
            onChange={event => { setFoodQuery(event.target.value); clearFoodSearch(); chooseFood(null); }}
            placeholder="z. B. Sucuk, Hähnchen, Kichererbsen …" />
          <p role="status" className="text-xs text-muted">
            {localFoods.length ? `${localFoods.length} Treffer · ohne Online-Suche` : favoritesOnly
              ? (favoriteNames.length ? "Keine Favoriten passen zu Kategorie und Suche." : "Noch keine Favoriten. Tippe auf den Stern neben einem Lebensmittel.")
              : "Kein Grundnahrungsmittel in dieser Auswahl."}
          </p>
          {localFoods.length > 0 && <div className="grid gap-2 min-[365px]:grid-cols-2" role="group" aria-label="Grundnahrungsmittel">
            {localFoods.slice(0,foodCount).map(food => {
              const favorite = favoriteNames.includes(food.name);
              return <div key={food.name} className="flex min-w-0 items-stretch gap-1">
                <button type="button" aria-pressed={chosenFood === food} onClick={() => chooseFood(food)}
                  className={`min-h-11 min-w-0 flex-1 break-words rounded-lg border px-3 py-2 text-start text-sm ${chosenFood === food ? "border-accent bg-accent/15 text-accent" : "border-accent/20 bg-accent/5 text-paper hover:border-accent/50"}`}>
                  {food.name}
                </button>
                {favoritesReady && <button type="button" className="btn-ghost h-11 min-w-11 shrink-0 px-0"
                  aria-label={`Favorit: ${food.name}`} aria-pressed={favorite} onClick={() => toggleFoodFavorite(food.name)}>
                  <Star size={18} aria-hidden="true" className={favorite ? "fill-accent text-accent" : "text-muted"} />
                </button>}
              </div>;
            })}
          </div>}
          {localFoods.length > 4 && <button type="button" className="min-h-11 text-sm font-medium underline underline-offset-2" onClick={() => setFoodCount(foodCount >= localFoods.length ? 4 : foodCount + 4)}>
            {foodCount >= localFoods.length ? "Weniger anzeigen" : "Weitere anzeigen"}
          </button>}
          {!favoritesOnly && <HealthPublicProductSearch scope="foods" query={foodQuery} barcodeShortcut={barcodeShortcut} onOpenManual={()=>{
            setMealFormOpen(true);
            requestAnimationFrame(()=>document.getElementById("health-meal-name")?.focus());
          }} onUseDrink={(event,product)=>{
            if(event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
            setLexiconDrink(prev=>({product:product.drink??undefined,manualName:product.drink?undefined:product.title,rev:prev.rev+1}));
            chooseView(event,"health-water");
          }} onUse={product=>{
            if(product.food){chooseFood(product.food);return;}
            chooseFood(null);
            setMealLabelDraft(null);setMealMicroDraft(null);setMealName(product.title);
            setMealAmount("");setMealKcal("");setMealProtein("");setMealCarbs("");setMealFat("");
            setMealFormOpen(true);
            requestAnimationFrame(()=>document.getElementById("health-meal-name")?.focus());
          }}/>}
          {chosenFood && <>
            <div className="rounded-lg bg-accent/5 p-2.5">
              <p className="text-sm font-semibold">{chosenFood.name}</p>
              <p className="text-xs text-muted">{chosenFood.source ? <>
                {chosenFood.source.kind === "reference" ? "Durchschnittswert · " : chosenFood.source.kind==="community"?"Online-Etikett pro 100 g · ":"Herstellerwert pro 100 g · "}
                <a className="underline" href={chosenFood.source.href} target="_blank" rel="noreferrer">{chosenFood.source.label}</a>{chosenFood.source.code ? ` (${chosenFood.source.code})` : ""}
              </> : "category" in chosenFood ? "Integrierter Richtwert, kein Markenwert." : "Open Food Facts: Werte bitte mit der Packung abgleichen."}</p>
            </div>
            <label className="grid gap-1 text-sm">Menge (g)
              <input className={fieldClass} type="text" inputMode="decimal" maxLength={9} value={foodGrams} onChange={e => setFoodGrams(e.target.value)} />
            </label>
            <p className="text-sm text-muted" role="status">{portion
              ? `${format(portion.kcal)} kcal · Protein ${format(portion.protein)} g · KH ${format(portion.carbs)} g · Fett ${format(portion.fat)} g`
              : "Gib eine Menge von 1 bis 5.000 g ein."}</p>
            {chosenFood.details&&<HealthFoodPortionDetails values={chosenFood.details} grams={portion?.grams} />}
            <button type="button" className="btn-primary px-2.5 text-sm" disabled={!portion} onClick={useFood}>Nährwerte übernehmen</button>
          </>}
        </div>
        </details>
          <select aria-label="Mahlzeit" className={fieldClass} value={mealType} onChange={e => setMealType(e.target.value as MealType)}>
            {MEAL_TYPES.map(type => <option key={type} value={type} className="bg-zinc-900">{type}</option>)}
          </select>
          <input id="health-meal-name" className={fieldClass} aria-label="Lebensmittel" placeholder="Lebensmittel / Gericht" maxLength={120}
            value={mealName} onChange={e => setMealName(e.target.value)} />
          <input className={fieldClass} aria-label="Menge" placeholder="Menge, z. B. 200 g (optional)" maxLength={60}
            value={mealAmount} onChange={e => setMealAmount(e.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            {([
              ["Kalorien (kcal)", mealKcal, setMealKcal],
              ["Protein (g)", mealProtein, setMealProtein],
              ["Kohlenhydrate (g)", mealCarbs, setMealCarbs],
              ["Fett (g)", mealFat, setMealFat],
            ] as const).map(([label, value, setter]) => (
              <label key={label} className="grid gap-1 text-xs text-muted">
                {label}
                <input className={fieldClass} type="number" min={0} max={100000} step="any" inputMode="decimal"
                  value={value} onChange={e => setter(e.target.value)} placeholder="0" />
              </label>
            ))}
          </div>
          {unchangedMealMicros&&<p className="text-xs text-muted">Bekannte Mikronährstoffe aus der gewählten Portion werden mitgespeichert.</p>}
          {mealMicroDraft&&!unchangedMealMicros&&<p className="text-xs text-muted">Der Eintrag wurde geändert. Automatische Mikronährstoffe werden nur für unveränderte Katalogportionen übernommen.</p>}
          {!!mealName.trim()&&(unchangedMealMicros?.length??0)<2&&<HealthPortionMicroLabel key={mealLabelKey} draft={mealLabel} quantity={mealLabelGrams} unit="g"
            valid={mergedMealMicros!==null} onChange={draft=>setMealLabelDraft({key:mealLabelKey,draft})}/>}
          <button type="button" className="btn-primary" disabled={mergedMealMicros===null} onClick={addMeal}>Mahlzeit speichern</button>
          </div>
        </details>
        <details className="rounded-xl border border-accent/20 p-3">
          <summary className="cursor-pointer font-semibold">Tagesprotokoll · {data.meals.length} {data.meals.length === 1 ? "Eintrag" : "Einträge"}</summary>
          <div className="mt-2 grid gap-2">
        {MEAL_TYPES.map(type => (
          <div key={type} className="grid gap-2 border-t border-white/10 pt-3">
            <h3 className="font-semibold">{type}</h3>
            {data.meals.filter(m => m.type === type).length === 0 && <p className="text-sm text-muted">Noch nichts eingetragen.</p>}
            {data.meals.filter(m => m.type === type).map(meal => (
              <div key={meal.id} className="flex items-start justify-between gap-2 rounded-xl bg-white/5 p-3">
                <div className="min-w-0">
                  <p className="font-semibold break-words">{meal.name}{meal.amount ? ` · ${meal.amount}` : ""}</p>
                  <p className="text-xs text-muted">{format(meal.kcal)} kcal · P {format(meal.protein)} g · KH {format(meal.carbs)} g · F {format(meal.fat)} g</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" className="min-h-11 rounded-lg px-2 text-xs font-medium text-accent"
                    aria-label={`${meal.name} ins Formular übernehmen`} onClick={() => fillMeal(meal)}>Übernehmen</button>
                  <button type="button" aria-label={`${meal.name} löschen`} className="grid h-11 w-11 place-items-center rounded-lg text-muted"
                    onClick={() => save({ ...data, meals: data.meals.filter(m => m.id !== meal.id) })}><Trash2 size={18} aria-hidden /></button>
                </div>
              </div>
            ))}
          </div>
        ))}
          </div>
        </details>
      </section>
      </div>

      <div hidden={view!=="health-meals"}>{user&&<HealthMealIdeas key={user.id} ownerId={user.id} />}</div>

      <div hidden={view!=="health-calories"}>
      <section className="card grid gap-3">
        <h2 id="health-calories" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Calculator className="text-accent" /> Kaloriencoach</h2>
        <p className="text-sm text-muted">Tagesziel und erfasste Kalorien bleiben getrennt. Bewegung ändert auf Wunsch nur das Ziel.</p>
        {dailyTarget > 0 ? (
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm text-muted">{remaining<0?"Über Tagesziel":"Noch verfügbar"}</p>
            <p className={`text-3xl font-bold ${remaining < 0 ? "text-red-400" : "text-accent"}`}>{format(Math.abs(remaining),firstStep?2:1)} kcal</p>
            <p className="text-sm text-muted">Tagesziel {format(activeBudget.budget,firstStep?2:1)} − erfasst {format(eaten)} kcal</p>
          </div>
        ) : <p className="text-sm text-yellow-300">Noch kein Kalorienziel gespeichert. Nutze den Rechner unten.</p>}
        {firstStepFeature&&<div className="rounded-xl border border-accent/20 p-3">
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" checked={firstStep} disabled={!stepBudget.ready||(!firstStep&&dailyTarget<=0)} onChange={event=>{
              if(stepBudget.setEnabled(event.currentTarget.checked,dailyTarget)){setStepsInput("");setMessage("");}
              else setMessage("Einstellung konnte nicht gespeichert werden.");
            }}/>
            Mein Basisziel enthält keine Schritte. Ab dem ersten Schritt anrechnen.
          </label>
          <p className="text-xs text-muted">Richtwert: 0,04 kcal je Schritt. Es zählen nur danach für dein Konto auf diesem Gerät gespeicherte Tageswerte. Die bisherige Berechnung pausiert in diesem Modus.</p>
          {stepBudget.choice&&stepBudget.choice.confirmedBaseline!==dailyTarget&&<div className="py-2">
            <p role="status" className="text-sm text-muted">Dein Basisziel hat sich geändert. Bis zur neuen Bestätigung werden keine Schritte angerechnet.</p>
            <button type="button" className="btn-ghost min-h-11 text-sm" disabled={!stepBudget.ready||dailyTarget<=0}
              onClick={()=>setMessage(stepBudget.setEnabled(true,dailyTarget)?"Neues Basisziel ohne Schritte bestätigt.":"Einstellung konnte nicht gespeichert werden.")}>
              Neues Basisziel ohne Schritte bestätigen
            </button>
          </div>}
        </div>}
        {!firstStep&&<><label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={creditSteps} onChange={e => setCreditSteps(e.target.checked)} />
          Zusätzliche Schritte über 6.000 pro Tag anrechnen (Schätzung)
        </label>
        <p className="text-xs text-muted">0,04 kcal je zusätzlichem Schritt als grobe Schätzung. Standardmäßig aus, um Bewegung nicht doppelt zu zählen.</p></>}
        {view==="health-calories"&&<HealthWorkoutEstimates key={"workouts:"+ownerId+":"+date} diary={workoutDiary} age={age} weight={weight}
          base={dailyTarget} manual={activeBudget.source==="manual"} steps={trackedSteps} open={workoutEstimateOpen}/>}
        <HealthActivityTargets key={ownerId+":"+date} base={dailyTarget} summary={activeBudget} value={dayActivity.value} firstStep={firstStep}
          ready={dayActivity.ready} onSave={dayActivity.save} />
        <HealthDailyMacroTargets key={"macros:"+ownerId+":"+date} value={dayMacros.value} baseline={usualMacroTargets}
          ready={dayMacros.ready&&macroGoalStore.ready} onSave={dayMacros.save} />
        <a href="#health-food" onClick={event=>chooseView(event,"health-food")} className="min-h-11 content-center text-sm text-accent underline underline-offset-4">Zu den Makrozielen</a>
        <details className="rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer font-semibold">Persönlichen Kalorienbedarf berechnen</summary>
          <div className="mt-3 grid gap-3">
            <p className="text-sm text-muted">Profildaten: {hasBodyData ? `${weight} kg · ${height} cm · ${age} Jahre` : "Gewicht, Größe oder Alter fehlen. Bitte im Profil ergänzen."}</p>
            <label className="grid gap-1 text-sm">Berechnungsgrundlage
              <select className={fieldClass} value={sex} onChange={e => setSex(e.target.value as "male" | "female")}>
                <option value="male">Männlich</option><option value="female">Weiblich</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">Aktivitätsniveau
              <select className={fieldClass} value={activity} onChange={e => setActivity(e.target.value)}>
                <option value="1.2">Überwiegend sitzend</option>
                <option value="1.375">Leicht aktiv</option>
                <option value="1.55">Moderat aktiv</option>
                <option value="1.725">Sehr aktiv</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">Ziel
              <select className={fieldClass} value={goalMode} onChange={e => setGoalMode(e.target.value as "lose" | "maintain" | "gain")}>
                <option value="lose">Abnehmen / Definieren</option>
                <option value="maintain">Gewicht halten</option>
                <option value="gain">Muskelaufbau</option>
              </select>
            </label>
            {hasBodyData && <p className="text-sm">Grundumsatz: {format(Math.round(bmr))} kcal · Erhaltung: {format(maintenance)} kcal<br/><strong>Vorschlag: {format(suggested)} kcal / Tag</strong></p>}
            <button type="button" className="btn-primary" disabled={!hasBodyData} onClick={saveCalorieTarget}>Vorgeschlagenes Kalorienziel speichern</button>
            <p className="text-xs text-muted">Mifflin-St-Jeor-Schätzung. Passe dein Ziel anhand des Gewichtsverlaufs an. Aktivitätsfaktor und Schrittbonus können sich überschneiden.</p>
          </div>
        </details>
      </section>
      </div>

      <div hidden={view!=="health-steps"}>
      <section className="card grid gap-3">
        <h2 id="health-steps" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Footprints className="text-accent" /> Schritte</h2>
        <p className="text-2xl font-bold">{trackedSteps.toLocaleString("de-DE")} <span className="text-sm font-normal text-muted">/ {stepGoal.toLocaleString("de-DE")}</span></p>
        <ProgressBar value={trackedSteps} goal={stepGoal} label="Schrittziel" />
        <p className="text-sm text-muted">Trage den Tageswert ein, zum Beispiel aus Apple Health. Der neue Wert ersetzt den alten; er wird nicht addiert.</p>
        {firstStep&&<p className="text-xs text-muted">Ab dem ersten gespeicherten Schritt zählt die Schätzung im Kaloriencoach. Frühere Gerätewerte werden nicht übernommen.</p>}
        <form className="flex gap-2" onSubmit={event => {event.preventDefault();saveSteps();}}>
          <input className={fieldClass} aria-label="Schrittzahl des Tages" type="text" maxLength={14}
            inputMode="numeric" placeholder="z. B. 8.452" value={stepsInput} onChange={e => setStepsInput(e.target.value)} />
          <button className="btn-primary px-2.5 text-sm" type="submit">Speichern</button>
        </form>
        <details className="rounded-xl border border-accent/20 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-accent">Schrittziel ändern</summary>
          <form className="mt-3 grid gap-2" onSubmit={event => {event.preventDefault();saveStepGoal();}}>
            <label className="grid gap-1 text-sm">Mein Schrittziel pro Tag
              <input className={fieldClass} inputMode="numeric" maxLength={14} value={goalInput} onChange={e=>{setGoalInput(e.target.value);setStepGoalStatus("");}} />
            </label>
            <button type="submit" className="btn-ghost">Schrittziel speichern</button>
            <p className="text-xs text-muted">Nur für die Anzeige auf diesem Gerät. Dein Kalorienziel bleibt unverändert.</p>
            {stepGoalStatus&&<p role="status" className="text-sm text-muted">{stepGoalStatus}</p>}
          </form>
        </details>
      </section>
      </div>

      <div hidden={view!=="health-water"}>
      <section className="card grid gap-3">
        <h2 id="health-water" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Droplets className="text-accent" /> Getränke</h2>
        <p className="text-2xl font-bold" data-bodyquest-hydration-total>{new Intl.NumberFormat("de-DE",{maximumFractionDigits:3}).format(hydrationMl / 1000)} L <span className="text-sm font-normal text-muted">/ {format(WATER_GOAL / 1000)} L</span></p>
        <ProgressBar value={hydrationMl} goal={WATER_GOAL} label="Trinkziel" />
        <p className="text-sm text-muted">Getränke zählen zum Trinkziel. Bekannte Kalorien und Makros fließen direkt in Ernährung ein; bitte nicht zusätzlich als Mahlzeit buchen.</p>
        <HealthDrinkDiary key={ownerId+":"+date+":"+lexiconDrink.rev} diary={drinkDiary} initialProduct={lexiconDrink.product} initialManualName={lexiconDrink.manualName} />
        {data.waterMl>0&&<div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>Früher erfasstes Wasser: {format(data.waterMl)} ml</span>
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs"
            onClick={() => save({ ...data, waterMl: Math.max(0, data.waterMl - 250) })}>−250 ml vom früheren Wasserstand</button>
        </div>}
        {user && <HydrationReminder key={user.id} userId={user.id} />}
      </section>
      </div>

      <div hidden={view!=="health-sleep"}>
      <section className="card grid gap-3">
        <h2 id="health-sleep" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Moon className="text-accent" /> Schlaf</h2>
        <p className="text-2xl font-bold">{Math.floor(data.sleepMinutes / 60)} h {data.sleepMinutes % 60} min <span className="text-sm font-normal text-muted">/ 8 h</span></p>
        <ProgressBar value={data.sleepMinutes} goal={SLEEP_GOAL} label="Schlafziel" />
        <div className="flex flex-wrap items-center gap-2">
          <input className="w-24 rounded-xl border border-white/20 bg-transparent p-3" aria-label="Stunden Schlaf"
            type="number" min={0} max={24} placeholder="Stunden" value={sleepHours} onChange={e => setSleepHours(e.target.value)} />
          <input className="w-24 rounded-xl border border-white/20 bg-transparent p-3" aria-label="Minuten Schlaf"
            type="number" min={0} max={59} placeholder="Minuten" value={sleepMins} onChange={e => setSleepMins(e.target.value)} />
          <button type="button" className="btn-primary" onClick={saveSleep}>Speichern</button>
        </div>
      </section>
      </div>

      <div hidden={view!=="health-lexicon"}><HealthLexicon onChooseFood={chooseLexiconFood} onChooseDrink={chooseLexiconDrink}
        onOpenDrinks={event=>chooseLexiconDrink(event)} onOpenSupplements={(event,item)=>{
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
          setLexiconSupplement(last=>({item,rev:last.rev+1}));
          chooseView(event,"health-supplements");
        }} /></div>

      <div hidden={view!=="health-supplements"}>
      <section className="card grid gap-3">
        <h2 id="health-supplements" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><Pill className="text-accent" /> Supplements</h2>
        <HealthSupplementMicroDay entries={nutritionSupplementStore.value} ready={nutritionSupplementStore.ready}/>
        {view==="health-supplements"&&renderSupplementDiary(true)}
        <details className="rounded-xl border border-accent/20 p-3">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Einnahme-Checkliste ohne Nährwerte</summary>
        <p className="text-xs text-muted">Nur als Notiz. Wenn die Einnahme in der Tagesübersicht zählen soll, nutze oben „Supplement eintragen“.</p>
        {data.supplements.length === 0 && <p className="text-sm text-muted">Noch keine Supplements für diesen Tag.</p>}
        {data.supplements.map(s => (
          <div key={s.id} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <input type="checkbox" className="h-5 w-5 accent-lime-400" checked={s.taken}
              aria-label={`${s.name} eingenommen`} onChange={e => save({
                ...data, supplements: data.supplements.map(x => x.id === s.id ? { ...x, taken: e.target.checked } : x),
              })} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold break-words">{s.name}</p>
              <p className="text-xs text-muted">{[s.dose, s.time].filter(Boolean).join(" · ") || "Keine Angaben"}</p>
            </div>
            <button type="button" aria-label={`${s.name} löschen`} className="text-muted"
              onClick={() => save({ ...data, supplements: data.supplements.filter(x => x.id !== s.id) })}><Trash2 size={18} /></button>
          </div>
        ))}
        <div className="grid gap-3 rounded-xl border border-white/10 p-3">
          <h3 className="flex items-center gap-2 font-semibold"><Search size={18} /> Supplement-Finder</h3>
          <p className="text-sm text-muted">Finde passende Supplements nach deinem Trainingsziel. Die Vorschläge sind allgemeine Informationen, keine persönliche medizinische Empfehlung.</p>
          <input className={fieldClass} aria-label="Supplements suchen"
            placeholder="Kreatin, Whey, Omega-3 ..." value={suppSearch}
            onChange={e => setSuppSearch(e.target.value)} />
          <select className={fieldClass} aria-label="Supplement-Ziel" value={suppGoal}
            onChange={e => setSuppGoal(e.target.value as Goal)}>
            {GOALS.map(g => <option key={g} value={g} className="bg-zinc-900">{g}</option>)}
          </select>
          <p className="text-xs text-muted">{matchingSupplements.length} Treffer aus 25 Einträgen · Kostenlose Wissensdatenbank, keine Live-KI.</p>
          <div className="grid max-h-80 gap-2 overflow-y-auto">
            {matchingSupplements.map(item => (
              <div key={item.id} className="grid gap-2 rounded-xl bg-white/5 p-3">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted">{item.benefit}</p>
                <p className="text-xs text-muted"><strong>Evidenz:</strong> {item.evidence}</p>
                <p className="text-xs text-yellow-300"><strong>Hinweis:</strong> {item.caution}</p>
                <button type="button" className="btn-ghost" onClick={() => selectSupplement(item)}>
                  {suppSelected === item.id ? "✓ Ausgewählt" : "In Formular übernehmen"}
                </button>
              </div>
            ))}
            {matchingSupplements.length === 0 && <p className="text-sm text-muted">Keine Treffer. Du kannst unten manuell eintragen.</p>}
          </div>
        </div>
        <div className="grid gap-2 border-t border-white/10 pt-3">
          <input className={fieldClass} aria-label="Supplementname" placeholder="Name, z. B. Kreatin" maxLength={100}
            value={suppName} onChange={e => setSuppName(e.target.value)} />
          <input className={fieldClass} aria-label="Dosierung" placeholder="Dosierung, z. B. 5 g (optional)" maxLength={60}
            value={suppDose} onChange={e => setSuppDose(e.target.value)} />
          <input className={fieldClass} aria-label="Einnahmezeit" type="time" value={suppTime} onChange={e => setSuppTime(e.target.value)} />
          <button type="button" className="btn-primary" onClick={addSupplement}>Supplement hinzufügen</button>
        </div>
        <p className="text-xs text-muted">Nur Dokumentation deiner Einnahme, keine Dosierungsempfehlung.</p>
        </details>
      </section>
      </div>

      <div hidden={view!=="health-notes"}>
      <section className="card grid gap-3">
        <h2 id="health-notes" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><NotebookPen className="text-accent" /> Meine Notizen</h2>
        <textarea className="min-h-28 w-full rounded-xl border border-white/20 bg-transparent p-3"
          aria-label="Tagesnotiz" maxLength={2000} placeholder="Wie lief dein Tag? Training, Ernährung, Motivation ..."
          value={data.note} onChange={e => setData(old => ({ ...old, note: e.target.value }))} />
        <button className="btn-primary flex items-center justify-center gap-2" type="button"
          onClick={() => save(data)}><Save size={18} /> Notiz speichern</button>
      </section>
      </div>
      <p className="text-xs text-muted">
        Beta: Alle Einträge werden nur im Browser dieses Geräts gespeichert, nicht in Supabase.
        Browserdaten löschen oder Gerät wechseln kann Einträge verlieren. Keine automatische Synchronisierung,
        Tracker-Verbindung, Push-Erinnerung oder XP-Vergabe.
      </p>
    </div>
  );
}
