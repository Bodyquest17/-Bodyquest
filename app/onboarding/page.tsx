"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import type { Mission } from "@/components/MissionCard";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { GOALS } from "@/lib/goals";
import { HOME_COPY } from "@/lib/home-locale";
import { ONBOARDING_COPY, ONBOARDING_GOAL_COPY, parseOnboardingNumber as num } from "@/lib/onboarding-copy";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

type Targets = { calorie_target: number; protein_target_g: number; tdee: number; adjustment: number } | null;
type ValidationField = "age" | "height" | "weight" | "targetWeight" | "minutes";
type OnboardingError = { field: ValidationField; min: number; max: number } | "saveError" | "missionError" | null;

export default function OnboardingPage() {
  const router = useRouter();
  const { language, direction } = useBodyQuestLocale();
  const copy = ONBOARDING_COPY[language];
  const goalCopy = ONBOARDING_GOAL_COPY[language];
  const fmt = (text: string, values: Record<string, number | string>) => localizeBodyQuestText(language, text, values);
  const { loading, user, profile, error } = useProfile();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [secondary, setSecondary] = useState<string[]>([]);
  const [age, setAge] = useState(""); const [height, setHeight] = useState("");
  const [weight, setWeight] = useState(""); const [target, setTarget] = useState("");
  const [sex, setSex] = useState(""); const [level, setLevel] = useState("anfaenger");
  const [days, setDays] = useState(3); const [minutes, setMinutes] = useState("");
  const [location, setLocation] = useState(""); const [limits, setLimits] = useState("");
  const [diet, setDiet] = useState(""); const [allergies, setAllergies] = useState("");
  const [calories, setCalories] = useState(""); const [protein, setProtein] = useState("");
  const [targets, setTargets] = useState<Targets>(null);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<OnboardingError>(null);

  useEffect(() => { if (profile?.onboarding_done && step < 4) router.replace("/dashboard"); }, [profile, step, router]);

  // Schritt 3: vorsichtige Schätzung
  useEffect(() => {
    if (step !== 3) return;
    const w = num(weight), h = num(height), a = num(age);
    if (!w || !h || !a || !goal) { setTargets(null); return; }
    void getSupabase().rpc("calc_targets", {
      p_weight: w, p_height: h, p_age: a, p_sex: sex || null, p_days: days, p_goal: goal,
    }).then(({ data }) => setTargets(data as Targets));
  }, [step, weight, height, age, sex, days, goal]);

  function toggleSecondary(k: string) {
    setSecondary((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));
  }

  function validateStep2(): OnboardingError {
    const chk = (v: string, min: number, max: number, field: ValidationField) => {
      const n = num(v);
      return n !== null && (!Number.isFinite(n) || n < min || n > max) ? { field, min, max } : null;
    };
    return chk(age, 14, 100, "age") || chk(height, 100, 250, "height") || chk(weight, 30, 300, "weight")
      || chk(target, 30, 300, "targetWeight") || chk(minutes, 10, 240, "minutes");
  }
  const errorText = typeof err === "string" ? copy[err] : err ? fmt(copy.range, { field: copy[err.field], min: err.min, max: err.max }) : "";

  async function finish() {
    if (saving) return;
    setSaving(true); setErr(null);
    const payload: Record<string, unknown> = {
      goal_primary: goal, goals_secondary: secondary.filter((k) => k !== goal),
      fitness_level: level, days_per_week: days,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      username: (user?.user_metadata?.display_name as string | undefined) ?? undefined,
    };
    const put = (k: string, v: unknown) => { if (v !== null && v !== "" && v !== undefined) payload[k] = v; };
    put("age", num(age)); put("height_cm", num(height)); put("weight_kg", num(weight));
    put("target_weight_kg", num(target)); put("sex", sex); put("minutes_per_session", num(minutes));
    put("training_location", location); put("limitations", limits.trim()); put("diet_type", diet);
    put("allergies", allergies.trim()); put("calorie_target", num(calories)); put("protein_target_g", num(protein));

    try {
      const sb = getSupabase();
      const r = await sb.rpc("complete_onboarding", { p: payload });
      if (r.error) { setErr("saveError"); return; }
      const m = await sb.rpc("get_today_missions");
      if (m.error) { setErr("missionError"); return; }
      setMissions((m.data ?? []) as Mission[]);
      setStep(4);
    } catch { setErr("saveError"); }
    finally { setSaving(false); }
  }

  if (loading) return <p lang={language} dir={direction} role="status" className="p-6 text-muted">{copy.loading}</p>;
  if (error) return <p lang={language} dir={direction} role="alert" className="p-6 text-red-400">{copy.profileError}</p>;

  const chip = (on: boolean) => `rounded-xl border px-4 py-3 text-start ${on ? "border-accent bg-accent/10" : "border-white/10 bg-surface"}`;

  return (
    <main lang={language} dir={direction} className="mx-auto min-h-dvh max-w-lg px-4 pb-16 pt-[max(1.5rem,env(safe-area-inset-top))]">
      <div className="flex flex-wrap items-center justify-between gap-3"><Logo /><BodyQuestLanguageSelector /></div>
      <p className="mt-1 text-xs font-semibold tracking-wide text-accent">{HOME_COPY[language].headline}</p>
      <p className="mt-4 text-sm text-muted" aria-live="polite">{fmt(copy.step, { step, total: 4 })}</p>
      <div className="mb-5 mt-1 h-1.5 rounded-full bg-surface"><div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${step * 25}%` }} /></div>

      {step === 1 && (
        <section className="grid gap-4">
          <h1 className="font-display text-4xl font-bold leading-none">{copy.goalTitle}</h1>
          <p className="text-muted">{copy.goalIntro}</p>
          <div className="grid gap-2" role="radiogroup" aria-label={copy.mainGoal}>
            {GOALS.map((g) => (
              <button key={g.key} role="radio" aria-checked={goal === g.key} className={chip(goal === g.key)} onClick={() => setGoal(g.key)}>
                <span className="block font-semibold">{goalCopy[g.key].label}</span><span className="text-sm text-muted">{goalCopy[g.key].description}</span>
              </button>
            ))}
          </div>
          {goal && (
            <>
              <p className="text-muted">{copy.secondary}</p>
              <div className="flex flex-wrap gap-2">
                {GOALS.filter((g) => g.key !== goal).map((g) => (
                  <button key={g.key} aria-pressed={secondary.includes(g.key)} onClick={() => toggleSecondary(g.key)}
                    className={`rounded-full border px-3 py-2 text-sm ${secondary.includes(g.key) ? "border-accent bg-accent/10" : "border-white/10"}`}>{goalCopy[g.key].label}</button>
                ))}
              </div>
            </>
          )}
          <button className="btn-primary" disabled={!goal} onClick={() => setStep(2)}>{copy.next}</button>
        </section>
      )}

      {step === 2 && (
        <section className="grid gap-4">
          <h1 className="font-display text-4xl font-bold leading-none">{copy.currentTitle}</h1>
          <p className="text-sm text-muted">{copy.privacy}</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm text-muted">{copy.age}<input className="field" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} /></label>
            <label className="grid gap-1 text-sm text-muted">{copy.height}<input className="field" inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} /></label>
            <label className="grid gap-1 text-sm text-muted">{copy.weight}<input className="field" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} /></label>
            <label className="grid gap-1 text-sm text-muted">{copy.targetWeight}<input className="field" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} /></label>
          </div>
          <label className="grid gap-1 text-sm text-muted">{copy.sex}
            <select className="field" value={sex} onChange={(e) => setSex(e.target.value)}>
              <option value="">{copy.unspecified}</option><option value="m">{copy.male}</option><option value="w">{copy.female}</option><option value="d">{copy.diverse}</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">{copy.experience}
            <select className="field" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="anfaenger">{copy.beginner}</option><option value="fortgeschritten">{copy.advanced}</option><option value="profi">{copy.pro}</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">{fmt(copy.weeklyDays, { days })}
            <input type="range" min={1} max={7} value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
          <label className="grid gap-1 text-sm text-muted">{copy.minutes}<input className="field" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
          <label className="grid gap-1 text-sm text-muted">{copy.location}
            <select className="field" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">{copy.unspecified}</option><option value="gym">{copy.gym}</option><option value="zuhause">{copy.home}</option><option value="outdoor">{copy.outdoor}</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">{copy.constraints}
            <input className="field" value={limits} onChange={(e) => setLimits(e.target.value)} /></label>
          {errorText && <p role="alert" className="text-sm text-red-400">{errorText}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost" onClick={() => setStep(1)}>{copy.back}</button>
            <button className="btn-primary" onClick={() => { const v = validateStep2(); setErr(v); if (!v) setStep(3); }}>{copy.next}</button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="grid gap-4">
          <h1 className="font-display text-4xl font-bold leading-none">{copy.nutritionTitle}</h1>
          <label className="grid gap-1 text-sm text-muted">{copy.diet}
            <select className="field" value={diet} onChange={(e) => setDiet(e.target.value)}>
              <option value="">{copy.unspecified}</option><option value="alles">{copy.allFoods}</option><option value="vegetarisch">{copy.vegetarian}</option>
              <option value="vegan">{copy.vegan}</option><option value="pescetarisch">{copy.pescatarian}</option><option value="low_carb">{copy.lowCarb}</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">{copy.allergies}
            <input className="field" value={allergies} onChange={(e) => setAllergies(e.target.value)} /></label>
          <div className="card">
            <h2 className="font-display text-xl font-semibold">{copy.estimate}</h2>
            {targets ? (
              <p className="mt-1 text-sm text-muted">{fmt(copy.estimateValues, { tdee: targets.tdee, calories: targets.calorie_target, protein: targets.protein_target_g })}</p>
            ) : <p className="mt-1 text-sm text-muted">{copy.estimateMissing}</p>}
          </div>
          <p className="text-sm text-muted">{copy.override}</p>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm text-muted">{copy.calories}<input className="field" inputMode="numeric" value={calories} onChange={(e) => setCalories(e.target.value)} /></label>
            <label className="grid gap-1 text-sm text-muted">{copy.protein}<input className="field" inputMode="numeric" value={protein} onChange={(e) => setProtein(e.target.value)} /></label>
          </div>
          {errorText && <p role="alert" className="text-sm text-red-400">{errorText}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-ghost" onClick={() => setStep(2)}>{copy.back}</button>
            <button className="btn-primary" disabled={saving} onClick={finish}>{saving ? copy.saving : copy.createPlan}</button>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="grid gap-4">
          <h1 className="font-display text-4xl font-bold leading-none">{copy.planTitle}</h1>
          <p className="text-muted">{copy.planIntro}</p>
          <ul className="grid gap-3">{missions.map((m) => <li key={m.id} className="card grid gap-2">
            <h2 className="font-display text-xl font-semibold" dir="auto">{m.title}</h2>
            <p className="text-sm text-muted" dir="auto">{m.description}</p>
            <p className="text-sm font-bold text-accent">{fmt("{value} {xp}", { value: m.xp, xp: copy.xp })}</p>
          </li>)}</ul>
          <button className="btn-primary" onClick={() => router.push("/dashboard")}>{copy.start}</button>
        </section>
      )}
    </main>
  );
}
