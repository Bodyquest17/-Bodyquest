"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { starterExercises, type Exercise } from "@/lib/arenaExercises";
import PremiumUnlock from "@/components/PremiumUnlock";
import { PREMIUM_LEVEL } from "@/lib/premiumPlans";
import { useProfile, type Profile } from "@/lib/useProfile";
import { createArenaCompletionController } from "@/lib/arenaCompletion.mjs";
const categories = [{id:"all",name:"Alle"},{id:"bodyweight",name:"Bodyweight"},{id:"gym",name:"Gym"},{id:"quick",name:"Quick"},{id:"recovery",name:"Recovery"}];
function ArenaContent() {
  const { profile, loading, error } = useProfile({ requireOnboarding: true });
  if (loading) return <p className="card">Arena wird geladen…</p>;
  if (error) return <p role="alert" className="card text-sm">{error}</p>;
  if (!profile?.onboarding_done) return null;
  return <ArenaWorkout key={profile.id} profile={profile} />;
}

function ArenaWorkout({ profile }: { profile: Profile }) {
const search=useSearchParams();const [category,setCategory]=useState(search.get("category")||"all");const [query,setQuery]=useState("");const [chosen,setChosen]=useState<Exercise[]>([]);const [active,setActive]=useState(false);const [done,setDone]=useState<Record<string,number>>({});const [weights,setWeights]=useState<Record<string,string>>({});const [msg,setMsg]=useState("");const [history,setHistory]=useState<{id:string;completed_at:string;exercise_count:number;xp_awarded:number}[]>([]);const [access,setAccess]=useState(false);const [busy,setBusy]=useState(false);
const [pending, setPending] = useState(false);
const [completion] = useState(() => createArenaCompletionController());
useEffect(()=>{const sb=getSupabase();void sb.rpc("arena_has_access").then(({data})=>setAccess(data===true));void sb.from("arena_sessions").select("id,completed_at,exercise_count,xp_awarded").order("completed_at",{ascending:false}).limit(10).then(({data})=>setHistory(data||[]));},[profile]);
const premium=profile.level>=PREMIUM_LEVEL&&!access;
const visible=useMemo(()=>starterExercises.filter(x=>(category==="all"||category==="quick"||category==="recovery"||x.category===category)&&(category!=="recovery"||["Bird Dog","Dead Bug","Glute Bridge","Marching in Place"].includes(x.name))&&(category!=="quick"||x.difficulty==="Anfänger")&&(`${x.name} ${x.muscle}`.toLowerCase().includes(query.toLowerCase()))),[category,query]);
async function finish() {
  let attempt;
  try {
    attempt = completion.begin(chosen.map(({ slug }) => ({
      slug,
      sets: done[slug] || 0,
      weight_kg: weights[slug]?.trim() ? Number(weights[slug]) : null,
    })));
  } catch (error) {
    setMsg(error instanceof Error ? error.message : "Überprüfe deine Eingaben.");
    return;
  }
  if (!attempt) return; // Synchronous guard before React updates the disabled button.
  setPending(true);
  setBusy(true);
  setMsg("");

  try {
    const sb = getSupabase();
    const { data, error } = await sb.rpc("arena_complete_session", attempt);
    if (error) throw error;

    completion.settle(attempt.p_idempotency, true);
    setMsg(`Workout gespeichert. Für dieses Workout: ${data?.xp_awarded ?? 0} Arena-XP.`);
    setPending(false);
    setActive(false);
    setChosen([]);
    setDone({});
    setWeights({});

    // A history refresh failure must not make an already saved workout retryable.
    void (async () => {
      try {
        const { data: sessions, error: historyError } = await sb.from("arena_sessions")
          .select("id,completed_at,exercise_count,xp_awarded")
          .order("completed_at", { ascending: false }).limit(10);
        if (!historyError) setHistory(sessions ?? []);
      } catch {
        // The confirmation above remains authoritative.
      }
    })();
  } catch {
    completion.settle(attempt.p_idempotency, false);
    setMsg("Speichern konnte nicht bestätigt werden. Versuche denselben Abschluss erneut; deine Eingaben bleiben unverändert.");
  } finally {
    setBusy(false);
  }
}

function discardPending() {
  if (!window.confirm("Die App konnte den Abschluss nicht bestätigen. Das Workout könnte bereits gespeichert sein. Abbrechen und die Eingaben auf diesem Bildschirm verwerfen?")) return;
  if (!completion.discard()) return;
  setPending(false);
  setActive(false);
  setChosen([]);
  setDone({});
  setWeights({});
  setMsg("Wiederholung abgebrochen. Prüfe deinen Verlauf, bevor du dasselbe Workout neu erfasst.");
}
return <div className="space-y-5 pb-12"><div><p className="text-sm font-bold uppercase tracking-widest text-accent">BodyQuest</p><h1 className="font-display text-3xl font-bold">Trainings-Arena</h1><p className="text-sm text-muted">Zusätzlich trainieren – ohne Druck, in deinem Tempo.</p></div>{msg&&<p role="status" className="card border border-accent/30 text-sm">{msg}</p>}
{premium&&<PremiumUnlock onRedeemed={async () => {
  const { data } = await getSupabase().rpc("arena_has_access");
  setAccess(data === true);
}}/>}
<div className="flex gap-2 overflow-x-auto pb-1">{categories.map(c=><button key={c.id} onClick={()=>setCategory(c.id)} className={`btn whitespace-nowrap text-sm ${category===c.id?"btn-primary":"btn-ghost"}`}>{c.name}</button>)}</div>
{category==="quick"&&<p className="text-sm text-muted">Wähle 2–4 Übungen für ein kurzes Workout von etwa 5–20 Minuten.</p>}{category==="recovery"&&<p className="text-sm text-muted">Sanfte Übungen, ohne Schmerz und Leistungsdruck.</p>}
<input className="field" aria-label="Übungen suchen" placeholder="Übung oder Muskelgruppe suchen" value={query} onChange={e=>setQuery(e.target.value)}/>
{active?<section className="card space-y-4"><h2 className="text-xl font-bold">Aktives Workout</h2><p className="text-sm text-muted">Trage abgeschlossene Sätze ein. Du kannst jederzeit aufhören.</p>{chosen.map(x=><div className="rounded-xl border border-white/10 p-3" key={x.slug}><p className="font-semibold">{x.name}</p><p className="text-sm text-muted">Empfehlung: {x.sets} Sätze · {x.reps}</p><div className="mt-2 flex items-center gap-2"><button className="btn-ghost" type="button" disabled={pending || busy} aria-label={`Satz abziehen: ${x.name}`} onClick={()=>setDone(d=>({...d,[x.slug]:Math.max(0,(d[x.slug]||0)-1)}))}>−</button><span className="min-w-20 text-center">{done[x.slug]||0} Sätze</span><button className="btn-primary" type="button" disabled={pending || busy} aria-label={`Satz hinzufügen: ${x.name}`} onClick={()=>setDone(d=>({...d,[x.slug]:Math.min(20,(d[x.slug]||0)+1)}))}>+</button></div>{x.category==="gym"&&<input className="field mt-2" disabled={pending || busy} aria-label={`Gewicht für ${x.name} in kg`} type="number" min="0" max="1000" step="0.5" placeholder="Gewicht in kg (optional)" value={weights[x.slug]||""} onChange={e=>setWeights(w=>({...w,[x.slug]:e.target.value}))}/>}</div>)}{pending && <p className="text-sm text-muted">Lass diese Seite für eine Wiederholung geöffnet. Die App speichert dafür nichts im Browserspeicher.</p>}
<button type="button" className="btn-primary w-full" disabled={busy || (!pending && !Object.values(done).some(n => n > 0))} onClick={() => void finish()}>
{busy ? "Workout wird gespeichert …" : pending ? "Abschluss erneut senden" : "Workout abschließen"}
</button>
{pending
  ? <button type="button" className="btn-ghost w-full" disabled={busy} onClick={discardPending}>Wiederholung abbrechen</button>
  : <button type="button" className="btn-ghost w-full" onClick={() => setActive(false)}>Zur Übungsauswahl</button>}</section>:<><section className="card space-y-3"><h2 className="font-semibold">Mein Workout ({chosen.length} Übungen)</h2><div className="flex flex-wrap gap-2">{chosen.map(x=><button className="rounded-lg border border-white/20 px-3 py-2 text-sm" key={x.slug} onClick={()=>setChosen(c=>c.filter(y=>y.slug!==x.slug))}>{x.name} ×</button>)}</div><button className="btn-primary w-full" disabled={!chosen.length||premium} onClick={()=>{if (completion.openNext()){setActive(true);setMsg("")}}}>Workout starten</button>{premium&&<p className="text-xs text-muted">Eigene Workouts werden nach der Freischaltung verfügbar. Einzelübungen kannst du weiterhin ansehen.</p>}</section><div className="grid gap-3 sm:grid-cols-2">{visible.map(x=><article className="card space-y-2 border border-white/10" key={x.slug}><div className="flex justify-between gap-2"><h3 className="font-semibold">{x.name}</h3><span className="text-xs text-accent">{x.difficulty}</span></div><p className="text-xs text-muted">{x.muscle} · {x.equipment}</p><p className="text-sm">{x.sets} × {x.reps}</p><details className="text-sm"><summary className="cursor-pointer text-accent">Technik & Sicherheit</summary><p className="mt-2">{x.instructions}</p><p className="mt-2 text-amber-200">{x.safety}</p></details><button className="btn-ghost w-full" disabled={premium} onClick={()=>setChosen(c=>c.some(y=>y.slug===x.slug)?c.filter(y=>y.slug!==x.slug):[...c,x])}>{chosen.some(y=>y.slug===x.slug)?"Entfernen":"+ Zum Workout"}</button></article>)}</div></>}
<section className="card"><h2 className="mb-3 font-semibold">Deine letzten Workouts</h2>{!history.length?<p className="text-sm text-muted">Noch kein Workout gespeichert.</p>:<ul className="space-y-2">{history.map(h=><li key={h.id} className="flex justify-between gap-2 text-sm"><span>{new Date(h.completed_at).toLocaleDateString("de-DE")} · {h.exercise_count} Übungen</span><span className="text-accent">+{h.xp_awarded} XP</span></li>)}</ul>}</section></div>}
export default function ArenaPage(){return <Suspense fallback={<p className="card">Lade Arena…</p>}><ArenaContent/></Suspense>}
