"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { normalizeArenaExerciseSlug } from "@/lib/arenaExerciseLink";
import { getSupabase } from "@/lib/supabase";
import { arenaWorkoutExercises as starterExercises } from "@/lib/arenaWorkoutExercises";
import type { Exercise } from "@/lib/arenaExercises";
import { matchesArenaExercise } from "@/lib/arenaSearch.mjs";
import { arenaExerciseName } from "@/lib/arenaExerciseName.mjs";
import { arenaGuide, findArenaGuide } from "@/lib/arenaGuide.mjs";
import { isArenaCalisthenicsExercise } from "@/lib/arenaCalisthenics.mjs";
import { isArenaFocusWorkout } from "@/lib/arenaFocus.mjs";
import { arenaFocusCopy } from "@/lib/arena-focus-copy";
import { ArenaRoutinePicker, type ArenaPlanSection, type ArenaPlanSearchHandle } from "@/components/ArenaRoutinePicker";
import { ArenaCategoryNavigator, ArenaQuickAccess } from "@/components/ArenaNavigator";
import { arenaDurableDraftKey, arenaWorkoutDraftKey, restoreArenaDurableDraft, restoreArenaWorkoutDraft, sanitizeArenaWorkoutDraft } from "@/lib/arenaWorkoutDraft.mjs";
import { mergeArenaExercises } from "@/lib/arenaRoutines.mjs";
import { ArenaHistory } from "@/components/ArenaHistory";
import { canClearArenaCompletion,findArenaCompletionAttempt,prepareArenaCompletionDraft,readArenaCompletionAttempt,type ArenaCompletionAttempt } from "@/lib/arena-completion-v2.mjs";
import { ArenaSetLogger } from "@/components/ArenaSetLogger";
import {finishArenaSet,parseSetWeight,repSuggestion,replaceSetLog,type SetEntry,type SetLog} from "@/lib/arena-set-log.mjs";
import { ArenaWorkoutSteps } from "@/components/ArenaWorkoutSteps";
import { ArenaRestTimer } from "@/components/ArenaRestTimer";
import { initialRestTimer } from "@/lib/restTimer.mjs";
import { ArenaCardioTimer } from "@/components/ArenaCardioTimer";
import { ArenaGuideLibrary } from "@/components/ArenaGuideLibrary";
import { ArenaExerciseTechnique } from "@/components/ArenaExerciseTechnique";
import { ArenaShareExercise } from "@/components/ArenaShareExercise";
import { ArenaExerciseDetails } from "@/components/ExerciseAnatomy";
import { matchesArenaMuscle, muscleFilters, type MuscleFilter } from "@/lib/arenaMuscles.mjs";
import { ARENA_PLAN_VARIETY_COPY } from "@/lib/arena-plan-locale";
import { useProfile } from "@/lib/useProfile";
import { arenaBuilderHeading, arenaInterfaceCopy } from "@/lib/arena-interface-copy";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { arenaDraftCopy } from "@/lib/arena-workout-draft-copy";
const arenaSetDetailsEnabled=process.env.NEXT_PUBLIC_BODYQUEST_ARENA_SET_DETAILS==="1";
const categories = [{id:"all",name:"Alle"},{id:"gym",name:"Gym"},{id:"bodyweight",name:"Bodyweight"},{id:"calisthenics",name:"Calisthenics"},{id:"quick",name:"Quick"},{id:"recovery",name:"Mobility"},{id:"cardio",name:"Cardio"},{id:"regeneration",name:"Regeneration"},{id:"stretching",name:"Dehnen"},{id:"functional",name:"Functional"}];
// Existing Arena slugs: keep the server-side workout and XP contract unchanged.
const planSectionsByExerciseCategory: Record<string,ArenaPlanSection> = {bodyweight:"home",gym:"gym",calisthenics:"calisthenics",quick:"home",recovery:"mobility",cardio:"cardio",regeneration:"regeneration"};
const cardioWorkoutSlugs = new Set(["bodyweight-22", "bodyweight-23", "bodyweight-29", "bodyweight-30"]);
const findMatchingPlansCopy = {
  de:"Vorlagen dazu suchen", en:"Find matching plans", tr:"Uygun şablonları ara", ar:"ابحث عن خطط مطابقة",
  fr:"Chercher des modèles adaptés", es:"Buscar planes relacionados", it:"Cerca schede corrispondenti",
  pl:"Wyszukaj pasujące plany", uk:"Знайти відповідні плани", ru:"Найти подходящие планы",
} as const;
const exerciseMuscles=Object.keys(muscleFilters) as MuscleFilter[];
const exerciseMuscleGroupCopy={
  de:"Muskelgruppe", en:"Muscle group", tr:"Kas grubu", ar:"مجموعة العضلات",
  fr:"Groupe musculaire", es:"Grupo muscular", it:"Gruppo muscolare",
  pl:"Grupa mięśni", uk:"Група м’язів", ru:"Группа мышц",
} as const;
function ArenaContent(){
const {language,direction}=useBodyQuestLocale();
const ui=arenaInterfaceCopy(language);
const [draftSaved,draftUnavailable,draftSaveOnFinish,draftResume,draftDiscard,draftConfirm,draftExplanation,draftKeep,draftRemove]=arenaDraftCopy[language];
const draftLocale={lang:language,dir:direction};
const search=useSearchParams();const requestedExercise=search.get("uebung");const exerciseSlug=normalizeArenaExerciseSlug(requestedExercise);const {profile,loading}=useProfile({requireOnboarding:true,arenaExerciseSlug:exerciseSlug??undefined});const [category,setCategory]=useState(() => {const requested=search.get("category");return categories.some(c=>c.id===requested)?requested!:"all";});const [planSection,setPlanSection]=useState<ArenaPlanSection>(()=>planSectionsByExerciseCategory[category]??"home");const [query,setQuery]=useState("");const [muscle,setMuscle]=useState<MuscleFilter>("all");const [visibleCount,setVisibleCount]=useState(12);const [guideCount,setGuideCount]=useState(8);const [chosen,setChosen]=useState<Exercise[]>([]);const [active,setActive]=useState(false);const [done,setDone]=useState<Record<string,number>>({});const [weights,setWeights]=useState<Record<string,string>>({});const [msg,setMsg]=useState("");const [historyRefresh,setHistoryRefresh]=useState(0);const [access,setAccess]=useState(false);const [code,setCode]=useState("");const [busy,setBusy]=useState(false);
useEffect(()=>{if(!profile)return;const sb=getSupabase();void sb.rpc("arena_has_access").then(({data})=>setAccess(data===true));},[profile]);
const premium=(profile?.level||1)>=5&&!access;
const [draftOwner,setDraftOwner]=useState<string|null>(null);
const [started,setStarted]=useState(false);
const [workoutId,setWorkoutId]=useState<string|null>(null);
const [frozenAttempt,setFrozenAttempt]=useState<ArenaCompletionAttempt|null>(null);
const frozenAttemptRef=useRef<ArenaCompletionAttempt|null>(null);
const frozenLock=Boolean(frozenAttempt);
const [restTimer,setRestTimer]=useState(()=>initialRestTimer());
const [runningSet,setRunningSet]=useState<string|null>(null);
const [pendingReps,setPendingReps]=useState("");
const [guidedSlug,setGuidedSlug]=useState<string|null>(null);
const [timerMinimized,setTimerMinimized]=useState(false);
const restSignalWake=useRef<(()=>void)|null>(null);
const runningSetRef=useRef<string|null>(null);
const [nextCue,setNextCue]=useState<string|null>(null);
function cancelRunningSet(){
  runningSetRef.current=null;
  setRunningSet(null);
  setPendingReps("");
}
const [draftStorageOK,setDraftStorageOK]=useState(true);
const [confirmDiscard,setConfirmDiscard]=useState(false);
const persistedDraft=useRef<string|null>(null);
const [setLogs,setSetLogs]=useState<Record<string,SetLog>>({});
const ownerId=profile?.onboarding_done?profile.id:null;
const finishOwner=useRef(ownerId);
const finishInFlight=useRef(false);
const finishRetry=useRef<{owner:string;fingerprint:string;key:string}|null>(null);
const [finishFeedback,setFinishFeedback]=useState<{status:"saving"|"error";text:string}|null>(null);
useEffect(()=>{
  finishOwner.current=ownerId;
  setFinishFeedback(null);
},[ownerId]);
useEffect(()=>{
  if(!ownerId){ setDraftOwner(null); return; }
  let restored=null;
  let attempt:ArenaCompletionAttempt|null=null;
  const durableKey=arenaDurableDraftKey(ownerId);
  try {
    const raw=durableKey?localStorage.getItem(durableKey):null;
    restored=raw===null
      ? restoreArenaWorkoutDraft(sessionStorage.getItem(arenaWorkoutDraftKey(ownerId)),starterExercises)
      : restoreArenaDurableDraft(raw,ownerId,starterExercises);
    attempt=restored?.workoutId?readArenaCompletionAttempt(raw,ownerId,restored.workoutId):null;
    setDraftStorageOK(Boolean(durableKey));
  } catch {
    // When persistent storage is blocked, keep the already open tab usable.
    try { restored=restoreArenaWorkoutDraft(sessionStorage.getItem(arenaWorkoutDraftKey(ownerId)),starterExercises); } catch {}
    setDraftStorageOK(false);
  }
  setChosen(restored?restored.slugs.flatMap(slug=>{
    const item=starterExercises.find(exercise=>exercise.slug===slug);
    const target=restored.targets[slug];
    return item?[target?{...item,...target}:item]:[];
  }):[]);
  setDone(restored?.done??{});
  setSetLogs(restored?.setLogs??{});
  setWeights(restored?.weights??{});
  
  runningSetRef.current=restored?.pending?.slug??null;
  setRunningSet(runningSetRef.current);
  setPendingReps(restored?.pending?.reps??"");
  setGuidedSlug(restored?.guidedSlug??null);
  setTimerMinimized(false);
  setNextCue(null);
  setActive(false);
  setStarted(restored?.started??false);
  setWorkoutId(restored?.workoutId??null);
  frozenAttemptRef.current=attempt;
  setFrozenAttempt(attempt);
  setRestTimer(restored?.rest??initialRestTimer());
  setConfirmDiscard(false);
  persistedDraft.current=null; // Also migrate a valid older draft for this same account.
  setDraftOwner(ownerId);
},[ownerId]);
function currentDraftSnapshot(){return sanitizeArenaWorkoutDraft({slugs:chosen.map(item=>item.slug),targets:Object.fromEntries(chosen.map(({slug,sets,reps})=>[slug,{sets,reps}])),done,weights,setLogs,started,workoutId,rest:restTimer,guided:guidedSlug!==null,guidedSlug,pending:runningSet?{slug:runningSet,reps:pendingReps}:null},starterExercises);}
useEffect(()=>{
  if(!ownerId||draftOwner!==ownerId||frozenAttemptRef.current?.owner===ownerId)return;
  const snapshot=currentDraftSnapshot();
  const serialized=snapshot.slugs.length?JSON.stringify(snapshot):null;
  if(serialized===persistedDraft.current)return;
  try {
    const key=arenaDurableDraftKey(ownerId);
    if(!key)throw new Error("Missing draft owner");
    const outstanding=findArenaCompletionAttempt(localStorage.getItem(key),ownerId);
    if(outstanding){
      if(outstanding.workoutId===workoutId){
        frozenAttemptRef.current=outstanding;
        setFrozenAttempt(outstanding);
      }else{
        setDraftStorageOK(false);
        setFinishFeedback({status:"error",text:"Auf diesem Gerät wartet ein anderer Abschluss auf Bestätigung. Lade die Arena erneut, um ihn fortzusetzen."});
      }
      return;
    }
    if(serialized)localStorage.setItem(key,JSON.stringify({v:2,owner:ownerId,...snapshot}));
    else localStorage.removeItem(key);
    persistedDraft.current=serialized;
    setDraftStorageOK(true);
    try { sessionStorage.removeItem(arenaWorkoutDraftKey(ownerId)); } catch {}
  } catch {
    setDraftStorageOK(false);
    try {
      const key=arenaWorkoutDraftKey(ownerId);
      if(serialized)sessionStorage.setItem(key,JSON.stringify({v:1,savedAt:Date.now(),...snapshot}));
      else sessionStorage.removeItem(key);
    } catch {}
  }
},[ownerId,draftOwner,chosen,done,weights,setLogs,started,restTimer,guidedSlug,runningSet,pendingReps,workoutId]);
function removeFromWorkout(slug:string){
  if(frozenAttemptRef.current)return;
  if(slug===runningSet){cancelRunningSet();}
  if(slug===guidedSlug)setGuidedSlug(null);
  if(chosen.length===1&&chosen[0].slug===slug){setStarted(false);setRestTimer(initialRestTimer());}
  setChosen(current=>current.filter(exercise=>exercise.slug!==slug));
  const withoutExercise=<T,>(record:Record<string,T>)=>{
    if(!Object.hasOwn(record,slug))return record;
    const next={...record};
    delete next[slug];
    return next;
  };
  setDone(withoutExercise);
  setSetLogs(current=>{const next={...current};delete next[slug];return next;});
  setWeights(withoutExercise);
}
function clearDraft(){
  if(frozenAttemptRef.current)return;
  finishRetry.current=null;
  setFinishFeedback(null);
  setWorkoutId(null);
  cancelRunningSet();setNextCue(null);setGuidedSlug(null);
  setActive(false);setStarted(false);setChosen([]);setDone({});setSetLogs({});setWeights({});setRestTimer(initialRestTimer());setConfirmDiscard(false);
}
const workoutHeading = useRef<HTMLHeadingElement>(null);
const planSearch = useRef<ArenaPlanSearchHandle>(null);
const exerciseMuscleLabels=ARENA_PLAN_VARIETY_COPY[language].slice(9);
const exerciseMuscleGroupLabel=exerciseMuscleGroupCopy[language];
function updateExerciseMuscle(next:MuscleFilter){
  setMuscle(next);setVisibleCount(12);setGuideCount(8);
}
function findPlansForExerciseSearch(){
  const term=query.trim().slice(0,100).trimEnd();
  if((!term&&muscle==="all")||!planSearch.current)return;
  const section=planSectionsByExerciseCategory[category];
  if(section)setPlanSection(section);
  planSearch.current.findPlans(term,muscle);
}
useEffect(() => {
  if (active) workoutHeading.current?.focus();
}, [active]);
const visible=useMemo(()=>starterExercises.filter(x=>(category==="all"||category==="quick"||category==="recovery"||(category==="functional" ? isArenaFocusWorkout(category,x.slug) : category==="cardio" ? cardioWorkoutSlugs.has(x.slug) : category==="calisthenics" ? isArenaCalisthenicsExercise(x.slug) : x.category===category))&&(category!=="recovery"||["Bird Dog","Dead Bug","Glute Bridge","Marching in Place"].includes(x.name))&&(category!=="quick"||x.difficulty==="Anfänger")&&matchesArenaExercise(x, query, language)&&matchesArenaMuscle(x.slug,muscle)),[category,query,muscle,language]);
const guide = useMemo(() => findArenaGuide(category, query, language).filter(item=>(category!=="calisthenics"||isArenaCalisthenicsExercise(item.slug))&&matchesArenaMuscle(item.slug,muscle)), [category, query, muscle, language]);
const recoveryView=category==="regeneration";
const guideOnlyView=recoveryView||category==="stretching";
const focusCopy=arenaFocusCopy[language];
const focus=category==="stretching"||category==="functional"?category:null;
function startSet(slug:string){
  if(frozenAttemptRef.current||busy||runningSetRef.current!==null||(done[slug]??0)>=20)return;
  restSignalWake.current?.();
  runningSetRef.current=slug;
  setRunningSet(slug);
  setPendingReps("");
  setNextCue(null);
  setRestTimer(initialRestTimer(restTimer.preset));
}
function endSet(exercise:Exercise,entry:SetEntry){
  if(frozenAttemptRef.current||busy)return false;
  const slug=exercise.slug;
  const next=finishArenaSet(runningSetRef.current,slug,done[slug]??0,setLogs[slug],entry,restTimer.preset,Date.now());
  if(!next)return false;
  restSignalWake.current?.();
  // Consume the start before another click or React render can complete it again.
  cancelRunningSet();
  setSetLogs(logs=>({...logs,[slug]:next.log}));
  setDone(counts=>({...counts,[slug]:next.count}));
  const index=chosen.findIndex(item=>item.slug===slug);
  const nextExercise=index<0?undefined:chosen[index+1];
  setNextCue(next.count<exercise.sets
    ? `${arenaExerciseName(exercise,language)} · Satz ${next.count+1}`
    : nextExercise?arenaExerciseName(nextExercise,language):null);
  setRestTimer(next.rest);
  return true;
}
const completedSets = chosen.reduce((total, exercise) => total + (done[exercise.slug] ?? 0), 0);
const completedExercises = chosen.filter(exercise => (done[exercise.slug] ?? 0) > 0).length;
const hasDraft = chosen.length>0&&(started||completedSets>0||chosen.some(x=>Boolean(weights[x.slug])));
async function redeem(){setBusy(true);setMsg("");try{const {data,error}=await getSupabase().rpc("arena_redeem_code",{p_code:code.trim()});if(error)throw error;if(!data)throw Error("Code ungültig oder nicht für dieses Konto bestimmt.");setAccess(true);setCode("");setMsg("Dein Zugang wurde freigeschaltet!");}catch(e){setMsg(e instanceof Error?e.message:"Freischaltung fehlgeschlagen");}finally{setBusy(false)}}
async function finish(){
  if(!active||premium||busy||finishInFlight.current||runningSetRef.current!==null||completedSets===0||!ownerId)return;
  finishInFlight.current=true;
  setBusy(true);
  setMsg("");
  setFinishFeedback({status:"saving",text:"Workout wird gespeichert …"});
  try {
    if(workoutId){
      const draftKey=arenaDurableDraftKey(ownerId);
      if(!draftKey)throw Error("No arena owner");
      const stored=localStorage.getItem(draftKey);
      const frozen=readArenaCompletionAttempt(stored,ownerId,workoutId);
      // A rollout-off switch stops new v2 saves; never rebook an outstanding v2 as v1.
      if(!frozen&&!arenaSetDetailsEnabled){
        setFinishFeedback({status:"error",text:"Satzdetails werden gerade nicht gespeichert. Dein Entwurf bleibt auf diesem Gerät."});
        return;
      }
      const prepared=prepareArenaCompletionDraft(stored,ownerId,workoutId,currentDraftSnapshot());
      if(!prepared){
        setFinishFeedback({status:"error",text:"Der sichere Speicherstand konnte nicht bestätigt werden. Öffne den Entwurf erneut; es wurde nichts erneut gesendet."});
        return;
      }
      const attempt=prepared.attempt;
      if(prepared.storage!==stored)localStorage.setItem(draftKey,prepared.storage);
      // Freeze before making the request. The original owner, UUID, format and payload now survive reload.
      frozenAttemptRef.current=attempt;
      setFrozenAttempt(attempt);
      const {data,error}=await getSupabase().rpc("arena_complete_session_v2",{
        p_exercises:attempt.exercises,p_idempotency:attempt.key,p_expected_owner:attempt.owner,
      });
      if(error)throw error;
      if(finishOwner.current!==ownerId)return;
      if(!canClearArenaCompletion(data,attempt,finishOwner.current,localStorage.getItem(draftKey))){
        setFinishFeedback({status:"error",text:"Speichern nicht eindeutig bestätigt. Versuche denselben Abschluss erneut; dein Entwurf bleibt erhalten."});
        return;
      }
      // Clear only the storage snapshot that matches the actual acknowledged v2 attempt.
      localStorage.removeItem(draftKey);
      persistedDraft.current=null;
      frozenAttemptRef.current=null;
      setFrozenAttempt(null);
      setMsg("Workout gespeichert!");
      clearDraft();
      setHistoryRefresh(n=>n+1);
      return;
    }
    const exercises=chosen.map(x=>({slug:x.slug,sets:done[x.slug]||0,weight_kg:parseSetWeight(weights[x.slug])}));
    const fingerprint=JSON.stringify(exercises);
    const previous=finishRetry.current;
    const key=previous?.owner===ownerId&&previous.fingerprint===fingerprint?previous.key:crypto.randomUUID();
    finishRetry.current={owner:ownerId,fingerprint,key};
    const {data,error}=await getSupabase().rpc("arena_complete_session",{p_exercises:exercises,p_idempotency:key});
    if(error)throw error;
    if(finishOwner.current!==ownerId)return;
    finishRetry.current=null;
    setFinishFeedback(null);
    const xp=typeof data?.xp_awarded==="number"&&data.xp_awarded>0?data.xp_awarded:0;
    setMsg(xp>0?`Workout gespeichert! +${xp} Arena-XP`:"Workout gespeichert!");
    clearDraft();
    setHistoryRefresh(n=>n+1);
  } catch(error){
    if(finishOwner.current!==ownerId)return;
    const code=typeof error==="object"&&error!==null&&"code" in error?error.code:null;
    const text=code==="PGRST301"||code==="42501"
      ?"Speichern nicht möglich. Melde dich erneut an und öffne deinen Entwurf."
      :code==="PGRST202"||code==="42702"||code==="42883"
        ?"Das Speichern ist gerade nicht verfügbar. Versuch es später erneut."
        :"Speichern nicht bestätigt. Prüfe deine Verbindung und versuch es erneut.";
    setFinishFeedback({status:"error",text:text+" Dein Workout bleibt als Entwurf geöffnet."});
  } finally{
    finishInFlight.current=false;
    setBusy(false);
  }
}
if(loading||ownerId!==draftOwner)return <p className="card" {...draftLocale}>{ui.loading}</p>;
if(requestedExercise!==null&&!active) {
  if(!profile?.onboarding_done) return <p className="card">Bitte melde dich an oder vervollständige dein Profil, um die Übung anzusehen.</p>;
  const workout=starterExercises.find(item=>item.slug===exerciseSlug);
  const library=arenaGuide.find(item=>item.slug===exerciseSlug);
  const exercise=workout??library;
  return <section className="space-y-4 pb-12" aria-label="Übung direkt ansehen">
    <Link href="/arena" className="btn-ghost inline-flex min-h-11 items-center">Zur Trainings-Arena</Link>
    {exercise?<article className="card space-y-3" data-arena-direct-exercise={exercise.slug}>
      <p className="text-sm font-bold uppercase tracking-widest text-accent">Übung im Fokus</p>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h1 className="font-display text-3xl font-bold">{arenaExerciseName(exercise,language)}</h1>
        <ArenaShareExercise slug={exercise.slug} name={arenaExerciseName(exercise,language)}/>
      </div>
      <p className="text-xs text-muted">{exercise.muscle} · {exercise.equipment}</p>
      <ArenaExerciseDetails key={exercise.slug} initiallyOpen slug={exercise.slug} label={ui.details} className="text-sm" summaryClassName="cursor-pointer text-accent">
        <ArenaExerciseTechnique slug={exercise.slug} instructions={exercise.instructions} cue={"safety" in exercise ? exercise.safety : exercise.cue}/>
        {library?.source&&<a href={library.source} rel="noopener noreferrer" target="_blank" className="mt-2 inline-block text-xs text-accent underline">Fachquelle zur Bewegung</a>}
      </ArenaExerciseDetails>
    </article>:<p className="card" role="status">Diese Übung wurde nicht gefunden. In der Trainings-Arena kannst du nach Übungen suchen.</p>}
  </section>;
}
return <div className="space-y-5 pb-12" lang={language} dir={direction}><div><p className="text-sm font-bold uppercase tracking-widest text-accent">BodyQuest</p><h1 className="font-display text-3xl font-bold">{ui.title}</h1><p className="text-sm text-muted">{ui.intro}</p></div>
{!active&&<ArenaQuickAccess canBuild={!guideOnlyView&&!premium} onResume={started&&hasDraft&&!premium?()=>{setActive(true);setTimerMinimized(true);setMsg("");setConfirmDiscard(false);}:undefined}/>}
{!active&&<ArenaRoutinePicker key={"routine-picker:"+(ownerId??"anonymous")} language={language} section={planSection} onSection={setPlanSection} searchHandle={planSearch} ownerId={profile?.onboarding_done?profile.id:null} chosen={chosen} canAdd={Boolean(profile?.onboarding_done) && !premium && !frozenLock} onAdd={items=>setChosen(current=>mergeArenaExercises(current,items))}/>}
{msg&&<div className="card grid gap-2 border border-accent/30 text-sm"><p role="status">{msg}</p>
  {msg.startsWith("Workout gespeichert!")&&<>
    <Link href="/health#health-calories" className="min-h-11 content-center text-accent underline underline-offset-4">Kalorien und Makros für heute anpassen</Link>
  </>}
</div>}
{premium&&!recoveryView&&<section className="card space-y-3 border border-accent/30"><h2 className="text-xl font-bold">Level 5 erreicht 🔒</h2><p className="text-sm text-muted">Erweiterte Workouts benötigen deinen persönlichen Freischaltcode. Grundübungen bleiben nutzbar.</p><label className="block text-sm" htmlFor="unlock-code">Persönlicher Einmalcode</label><input id="unlock-code" className="field" value={code} onChange={e=>setCode(e.target.value)} placeholder="Code eingeben"/><button className="btn-primary w-full" disabled={busy||!code.trim()} onClick={()=>void redeem()}>Jetzt freischalten</button></section>}
<ArenaCategoryNavigator categories={categories.map(c=>c.id==="stretching"||c.id==="functional"?{...c,name:focusCopy[c.id].label}:c)}
  selected={category} disabled={runningSet!==null} language={language} direction={direction}
  onSelect={id=>{if(active)setActive(false);setCategory(id);if(planSectionsByExerciseCategory[id])setPlanSection(planSectionsByExerciseCategory[id]);setVisibleCount(12);setGuideCount(8);}}/>
{!active&&focus&&<p className="text-sm text-muted" lang={language} dir={direction} data-arena-exercise-focus={focus}>{focusCopy[focus].hint}</p>}
{category==="calisthenics"&&<p className="text-sm text-muted" lang="de" data-bodyquest-calisthenics>Trainiere mit dem eigenen Körpergewicht. Einige Übungen in der Bibliothek brauchen eine stabile Stange; achte auf den Gerätehinweis.</p>}
{category==="quick"&&<p className="text-sm text-muted">Wähle 2–4 Übungen für ein kurzes Workout von etwa 5–20 Minuten.</p>}{category==="recovery"&&<p className="text-sm text-muted">Sanfte Übungen, ohne Schmerz und Leistungsdruck.</p>}
<ArenaCardioTimer key={"cardio-timer:"+(ownerId ?? "anonymous")} visible={!active && category === "cardio"} />
{!active&&recoveryView&&<section className="card space-y-2 border border-accent/30" aria-labelledby="arena-recovery-title" data-bodyquest-arena-recovery>
  <p className="text-xs font-semibold uppercase tracking-wide text-accent">Ruhetag oder Cool-down</p>
  <h2 id="arena-recovery-title" className="font-display text-xl font-bold">Regeneration ohne Leistungsdruck</h2>
  <p className="text-sm text-muted">Nach dem Sport kannst du langsam auslaufen oder eine sanfte Übung auswählen. Am Ruhetag ist auch gar kein Training völlig in Ordnung.</p>
  <p className="text-xs text-muted">Ohne Zeitvorgabe, Trainingseintrag oder XP. Laufende Entwürfe bleiben erhalten.</p>
</section>}
{!active&&<div id="arena-exercise-tools" className="scroll-m-4 space-y-2">
  <input type="search" dir="auto" className="field" aria-label={ui.search} placeholder={ui.placeholder} value={query} onChange={e=>{setQuery(e.target.value);setVisibleCount(12);setGuideCount(8);}}/>
  <div className="grid gap-1">
    <label htmlFor="arena-muscle-filter" lang={language} dir={direction} className="text-xs font-semibold text-muted">{exerciseMuscleGroupLabel}</label>
    <div role="group" aria-label={exerciseMuscleGroupLabel} lang={language} dir={direction} className="flex flex-wrap gap-1.5" data-arena-quick-muscle>
      {(["torso","legs","back"] as const).map(id=><button key={id} type="button" aria-pressed={muscle===id}
        className={`${muscle===id?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-sm`}
        onClick={()=>updateExerciseMuscle(muscle===id?"all":id)}>{exerciseMuscleLabels[exerciseMuscles.indexOf(id)]}</button>)}
    </div>
    <select id="arena-muscle-filter" lang={language} dir={direction} value={muscle} className="field min-h-11 w-full text-sm" onChange={event=>updateExerciseMuscle(event.target.value as MuscleFilter)}>
      {exerciseMuscles.map((id,i)=><option key={id} value={id}>{exerciseMuscleLabels[i]}</option>)}
    </select>
  </div>
  {(query.trim()||muscle!=="all")&&<button type="button" className="btn-ghost min-h-11 w-full text-sm sm:w-auto" lang={language} dir={direction} aria-controls="arena-workout-templates" onClick={findPlansForExerciseSearch}>{findMatchingPlansCopy[language]}</button>}
  {(category==="gym"||query.trim()||muscle!=="all")&&<p role="status" className="text-sm text-muted">{!guideOnlyView&&`${visible.length} ${visible.length===1?"Workout-Übung":"Workout-Übungen"} · `}{guide.length} {guide.length===1?"Anleitung":"Anleitungen"}</p>}
</div>}
{!active&&guide.length>0&&<a href="#arena-exercise-guide" className="btn-ghost w-full text-sm">Zur Übungsbibliothek · {guide.length} {guide.length===1?"Anleitung":"Anleitungen"}</a>}
{started&&chosen.length>0&&<header data-arena-workout-heading={active?"active":"browse"}
  className={active?"sticky top-[max(0.25rem,env(safe-area-inset-top))] z-30 grid gap-1.5 rounded-xl border border-accent/30 bg-surface px-3 py-2 shadow-lg":"sticky top-[max(0.25rem,env(safe-area-inset-top))] z-20"}>
  {active&&<div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
    <h2 ref={workoutHeading} tabIndex={-1} className="scroll-mt-4 text-base font-bold">{ui.active}</h2>
    <p role="status" className="text-xs text-accent">{completedSets} {completedSets===1?"Satz":"Sätze"} erfasst · {completedExercises} von {chosen.length} Übungen</p>
  </div>}
  <ArenaRestTimer key={"arena-rest:"+(ownerId??"")} timer={restTimer} onChange={setRestTimer} controlsDisabled={runningSet!==null} nextCue={nextCue}
    wakeRef={restSignalWake} integrated={active} minimized={timerMinimized||!active}
    onToggleMinimized={()=>{if(!active)setActive(true);setTimerMinimized(active&&!timerMinimized);}}
    onResume={!active?()=>{setActive(true);setTimerMinimized(true);}:undefined}/>
</header>}
{active?<section className="card space-y-4" aria-label={ui.section}><p className="text-sm text-muted">{ui.planPrompt}</p><ArenaWorkoutSteps exercises={chosen} busy={busy||frozenLock||runningSet!==null} guidedSlug={guidedSlug} onGuide={setGuidedSlug} renderExercise={x=><div className="rounded-xl border border-white/10 p-3" key={x.slug}><p className="font-semibold">{arenaExerciseName(x,language)}</p><p className="text-sm text-muted">Empfehlung: {x.sets} Sätze · {x.reps}</p><ArenaExerciseDetails slug={x.slug} label={ui.details} className="mt-2 text-sm" summaryClassName="cursor-pointer text-accent"><ArenaExerciseTechnique slug={x.slug} instructions={x.instructions} cue={x.safety}/></ArenaExerciseDetails>{["gym","bodyweight","calisthenics"].includes(x.category)&&repSuggestion(x.reps)!==null?<ArenaSetLogger
  key={x.slug} name={arenaExerciseName(x,language)} target={x.reps} count={done[x.slug]??0} log={setLogs[x.slug]??[]} busy={busy||frozenLock}
  running={runningSet===x.slug} anotherRunning={runningSet!==null&&runningSet!==x.slug}
  weight={x.category==="gym"?weights[x.slug]??"":undefined}
  onWeight={x.category==="gym"?value=>setWeights(w=>({...w,[x.slug]:value})):undefined}
  pendingReps={runningSet===x.slug?pendingReps:""}
  onPendingReps={setPendingReps}
  onStart={()=>startSet(x.slug)}
  onCancel={cancelRunningSet}
  onFinish={entry=>endSet(x,entry)}
  onEdit={(index,entry)=>setSetLogs(logs=>({...logs,[x.slug]:replaceSetLog(logs[x.slug],done[x.slug]??0,index,entry)}))}
  onRemove={()=>{
    const count=done[x.slug]??0;
    if(busy||frozenAttemptRef.current||count<1)return;
    setSetLogs(logs=>({...logs,[x.slug]:(logs[x.slug]??[]).slice(0,count-1)}));
    setDone(current=>({...current,[x.slug]:count-1}));
  }}
/>:<div className="mt-2 flex items-center gap-2"><button type="button" className="btn-ghost min-h-11 min-w-11" aria-label={`Einen Satz abziehen: ${arenaExerciseName(x,language)}`} disabled={busy||frozenLock||runningSet!==null||!(done[x.slug]>0)} onClick={()=>setDone(d=>({...d,[x.slug]:Math.max(0,(d[x.slug]||0)-1)}))}>−</button><span className="min-w-20 text-center">{done[x.slug]||0} {done[x.slug]===1?"Satz":"Sätze"}</span><button type="button" className="btn-primary min-h-11 min-w-11" aria-label={`Einen Satz hinzufügen: ${arenaExerciseName(x,language)}`} disabled={busy||frozenLock||runningSet!==null||done[x.slug]>=20} onClick={()=>setDone(d=>({...d,[x.slug]:Math.min(20,(d[x.slug]||0)+1)}))}>+</button></div>}
{x.category==="gym"&&repSuggestion(x.reps)===null&&<input className="field mt-2" type="number" min="0" max="1000" step="0.5" disabled={busy||frozenLock} aria-label={`Gewicht in kg: ${arenaExerciseName(x,language)}`} placeholder="Gewicht in kg (optional)" value={weights[x.slug]||""} onChange={e=>setWeights(w=>({...w,[x.slug]:e.target.value}))}/>}</div>}/><div className="grid gap-2">
  <button type="button" className="btn-primary w-full" aria-describedby="arena-finish-feedback" aria-busy={finishFeedback?.status==="saving"}
    disabled={busy||premium||runningSet!==null||completedSets===0} onClick={()=>void finish()}>
    {finishFeedback?.status==="saving"?ui.saving:ui.finish}
  </button>
  {frozenLock&&<p className="text-sm text-accent">Dieser Abschluss wird unverändert erneut gesendet. Übungen und Sätze bleiben bis zur Bestätigung gesperrt.</p>}
  <p id="arena-finish-feedback" role="status" aria-live="polite" className={`text-sm ${finishFeedback?.status==="error"?"text-amber-200":"text-muted"}`}>
    {finishFeedback?.status==="saving"?finishFeedback.text:runningSet!==null
      ?ui.running
      :finishFeedback?.text??(completedSets===0?ui.needSet:"")}
  </p>
</div><button className="btn-ghost w-full" disabled={busy||runningSet!==null} onClick={()=>setActive(false)}>{ui.back}</button></section>:<>{!guideOnlyView&&<><section id="arena-workout-builder" className="card scroll-m-4 space-y-3"><h2 className="font-semibold">{arenaBuilderHeading(language,chosen.length)}</h2>{hasDraft&&<p {...draftLocale} className="text-sm text-muted">{draftStorageOK?(language==="de"?"Workout-Entwurf auf diesem Gerät gespeichert.":draftSaved):draftUnavailable} {draftSaveOnFinish}</p>}<div className="flex flex-wrap gap-2">{chosen.map(x=><button className="rounded-lg border border-white/20 px-3 py-2 text-sm" key={x.slug} disabled={frozenLock} onClick={()=>removeFromWorkout(x.slug)}>{arenaExerciseName(x,language)} ×</button>)}</div><button {...(hasDraft?draftLocale:{})} className="btn-primary w-full [overflow-wrap:anywhere]" disabled={!chosen.length||premium} onClick={()=>{if(!started){if(arenaSetDetailsEnabled)setWorkoutId(crypto.randomUUID());setGuidedSlug(chosen[0]?.slug??null);}setStarted(true);setActive(true);setTimerMinimized(true);setMsg("");setConfirmDiscard(false)}}>{hasDraft?draftResume:ui.start}</button>{hasDraft&&!frozenLock&&(!confirmDiscard?<button {...draftLocale} type="button" className="btn-ghost w-full text-sm [overflow-wrap:anywhere]" onClick={()=>setConfirmDiscard(true)}>{draftDiscard}</button>:<div {...draftLocale} className="space-y-2" role="group" aria-label={draftConfirm}><p className="text-xs text-muted">{draftExplanation}</p><div className="flex flex-wrap gap-2"><button type="button" className="btn-ghost text-sm" onClick={()=>setConfirmDiscard(false)}>{draftKeep}</button><button type="button" className="btn-ghost text-sm" onClick={clearDraft}>{draftRemove}</button></div></div>)}{!premium&&!chosen.length&&<p className="text-xs text-muted">{ui.getStarted}</p>}{premium&&<p className="text-xs text-muted">Eigene Workouts werden nach der Freischaltung verfügbar. Einzelübungen kannst du weiterhin ansehen.</p>}</section><div className="grid gap-3 sm:grid-cols-2">{visible.slice(0,visibleCount).map(x=><article className="card space-y-2 border border-white/10" key={x.slug}><div className="flex justify-between gap-2"><h3 className="font-semibold">{arenaExerciseName(x,language)}</h3><span className="text-xs text-accent">{x.difficulty}</span></div><p className="text-xs text-muted">{x.muscle} · {x.equipment}</p><p className="text-sm">{x.sets} × {x.reps}</p><ArenaExerciseDetails directLink slug={x.slug} label={ui.details} className="text-sm" summaryClassName="cursor-pointer text-accent"><ArenaExerciseTechnique slug={x.slug} instructions={x.instructions} cue={x.safety}/></ArenaExerciseDetails><button className="btn-ghost w-full" disabled={premium||frozenLock} onClick={()=>{if(chosen.some(y=>y.slug===x.slug))removeFromWorkout(x.slug);else setChosen(c=>c.some(y=>y.slug===x.slug)?c:[...c,x]);}}>{chosen.some(y=>y.slug===x.slug)?ui.remove:ui.add}</button></article>)}</div>
{visible.length>visibleCount&&<button type="button" className="btn-ghost w-full" onClick={()=>setVisibleCount(n=>n+12)}>{ui.more}</button>}
</>}
{!visible.length&&!guide.length&&<div className="card space-y-2">
  <p className="text-sm text-muted">{ui.none}</p>
  {(query.trim()||category!=="all"||muscle!=="all")&&<button type="button" className="btn-ghost w-full" onClick={()=>{setCategory("all");setMuscle("all");setQuery("");setVisibleCount(12);setGuideCount(8);}}>{ui.reset}</button>}
</div>}
<ArenaGuideLibrary key={profile?.id ?? "anonymous"} userId={profile?.id ?? null} entries={guide}
  visibleCount={guideCount} recovery={recoveryView} onMore={()=>setGuideCount(n=>n+8)} onResetCount={()=>setGuideCount(8)} />
</>}
{profile&&<ArenaHistory key={"arena-history:"+profile.id} refresh={historyRefresh} ownerId={profile.id} withSetDetails={arenaSetDetailsEnabled}/>}</div>}
function ArenaLoading(){const {language,direction}=useBodyQuestLocale();return <p className="card" lang={language} dir={direction}>{arenaInterfaceCopy(language).suspense}</p>;}
export default function ArenaPage(){return <Suspense fallback={<ArenaLoading/>}><ArenaContent/></Suspense>}
