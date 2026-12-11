"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, ChevronRight, Dumbbell, Flame, HeartPulse, ImagePlus, Medal, PartyPopper, Swords, Target, Trophy, X } from "lucide-react";
import design from "@/components/master-design.module.css";
import { HomeIntroLoader } from "@/components/HomeIntroLoader";
import { useDashboardIntro } from "@/lib/use-dashboard-intro";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { XpBar } from "@/components/XpBar";
import { RankBadge } from "@/components/RankBadge";
import { DayRing } from "@/components/DayRing";
import { EmptyState } from "@/components/EmptyState";
import { MissionCard, type Mission } from "@/components/MissionCard";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { goalLabel } from "@/lib/goals";
import { dashboardEntryLocale } from "@/lib/dashboard-entry-locale";
import { BODYQUEST_MOTTO } from "@/lib/bodyquest-brand";

type Progress = {
  percent: number;
  label: string;
  goal: string;
  goal_reached: boolean;
};
type MissionWithNote = Mission & { rejection_note?: string | null };

const SHORTCUTS = [
  { href: "/quests", titleKey: "quests", descriptionKey: "questsDescription", icon: Swords },
  { href: "/challenges", titleKey: "challenges", descriptionKey: "challengesDescription", icon: Trophy },
  { href: "/health", titleKey: "health", descriptionKey: "healthDescription", icon: HeartPulse },
  { href: "/leaderboard", titleKey: "ranking", descriptionKey: "rankingDescription", icon: Medal },
] as const;

const NEXT_GOALS = [
  { key: "gewicht_halten", label: "Gewicht halten" },
  { key: "muskelaufbau", label: "Muskeln aufbauen" },
  { key: "kraft", label: "Kraft verbessern" },
  { key: "leistung", label: "Neue Challenge" },
];

const isDone = (mission: MissionWithNote) =>
  mission.status === "done" || mission.status === "approved";

export default function DashboardPage() {
  const { loading, profile, error, reload } = useProfile({ requireOnboarding: true });
  const { language } = useBodyQuestLocale();
  const { lang, copy } = dashboardEntryLocale(language);
  const intro = useDashboardIntro(loading ? "loading" : profile?.onboarding_done && !error ? "ready" : "exit");
  const [missions, setMissions] = useState<MissionWithNote[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedMission, setSelectedMission] = useState<MissionWithNote | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState("");
  const [goalBusy, setGoalBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadData = useCallback(async () => {
    const sb = getSupabase();
    const result = await sb.rpc("get_today_missions");
    if (result.error) {
      setMsg(`Missionen konnten nicht geladen werden: ${result.error.message}`);
      return;
    }

    const list = (result.data ?? []) as MissionWithNote[];
    if (list.some((mission) => mission.status === "rejected")) {
      const notes = await sb.rpc("get_my_rejection_notes");
      if (!notes.error) {
        const byMission = new Map<string, string | null>(
          ((notes.data ?? []) as { mission_id: string; rejection_note: string | null }[])
            .map((note) => [note.mission_id, note.rejection_note])
        );
        setMissions(list.map((mission) => ({
          ...mission,
          rejection_note: byMission.get(mission.id) ?? mission.rejection_note ?? null,
        })));
      } else {
        setMissions(list);
      }
    } else {
      setMissions(list);
    }

    const goalResult = await sb.rpc("goal_progress");
    if (goalResult.error) {
      setProgress(null);
    } else {
      setProgress(goalResult.data as Progress);
    }
  }, []);

  useEffect(() => {
    if (profile?.onboarding_done) void loadData();
  }, [profile?.onboarding_done, loadData]);

  function openUpload(id: string) {
    const mission = missions.find((item) => item.id === id);
    if (!mission || busy) return;
    if (mission.status !== "open" && mission.status !== "rejected") return;
    setSelectedMission(mission);
    setFile(null);
    setMsg("");
    setSuccess("");
  }

  function closeUpload() {
    if (busy) return;
    setSelectedMission(null);
    setFile(null);
  }

  async function submitProof() {
    if (!selectedMission || !file || busy) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMsg("Bitte ein JPG-, PNG- oder WEBP-Bild auswählen.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setMsg("Das Bild darf höchstens 10 MB groß sein.");
      return;
    }

    const missionId = selectedMission.id;
    setBusy(missionId);
    setMsg("");
    setSuccess("");
    try {
      const sb = getSupabase();
      const auth = await sb.auth.getUser();
      if (auth.error || !auth.data.user) throw new Error("Bitte melde dich erneut an.");
      const userId = auth.data.user.id;
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${missionId}/${crypto.randomUUID()}.${ext}`;
      const uploaded = await sb.storage.from("mission-proofs").upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploaded.error) throw new Error(`Foto-Upload: ${uploaded.error.message}`);

      const submitted = await sb.rpc("submit_mission_proof", {
        p_mission_id: missionId,
        p_image_path: path,
      });
      if (submitted.error) {
        await sb.storage.from("mission-proofs").remove([path]);
        throw new Error(submitted.error.message);
      }

      setSelectedMission(null);
      setFile(null);
      setSuccess("Nachweis eingereicht! Nach der Adminfreigabe erhältst du deine XP.");
      await Promise.all([loadData(), reload()]);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Nachweis konnte nicht eingereicht werden.");
    } finally {
      setBusy(null);
    }
  }

  async function nextGoal(goal: string) {
    if (goalBusy) return;
    setGoalBusy(true);
    setMsg("");
    try {
      const result = await getSupabase().rpc("change_goal", { p_goal: goal });
      if (result.error) throw new Error(result.error.message);
      await Promise.all([loadData(), reload()]);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Ziel konnte nicht geändert werden.");
    } finally {
      setGoalBusy(false);
    }
  }

  if (intro.shown) return <HomeIntroLoader fixed language={language} progress={intro.progress} />;
  if (loading) return <p lang={lang} dir="ltr" role="status" className="card text-muted">{copy.loading}</p>;
  if (error) return <p role="alert" className="card text-red-400">{error}</p>;
  if (!profile) return null;

  const done = missions.filter(isDone).length;
  const pending = missions.filter((mission) => mission.status === "pending").length;
  const total = missions.length;
  const todayPercent = total > 0 ? Math.round((done / total) * 100) : 0;
  const goalPercent = progress ? Math.max(0, Math.min(100, Number(progress.percent) || 0)) : null;
  const motivation = todayPercent === 100
    ? copy.allDone
    : todayPercent >= 60
      ? copy.nearly
      : todayPercent > 0
        ? copy.some
        : pending > 0
          ? copy.reviewing
          : copy.start;

  return (
    <div lang="de" dir="ltr" className={`${design.dashboardShell} grid gap-5`}>
      <header lang={lang} className={`${design.dashboardHero} grid gap-4 p-5 sm:p-7`}>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p lang="en" className={`${design.eyebrow} min-w-0 text-accent`}>{BODYQUEST_MOTTO}</p>
          <Link href="/mitteilungen" aria-label={copy.notifications} title={copy.notificationsTitle} className="btn-ghost grid min-h-11 min-w-11 shrink-0 place-items-center px-1">
            <Bell size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="min-w-0">
          <h1 className="break-words font-display text-4xl font-extrabold leading-none text-paper sm:text-5xl">
            {copy.hello} <bdi>{profile.username ?? copy.athlete}</bdi>
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span lang="de"><RankBadge level={profile.level} /></span>
          </div>
          <p className="mt-3 text-sm text-muted">{motivation}</p>
        </div>
      </header>

      <Link href="/arena" lang={lang} data-bodyquest-dashboard-training
        className="group flex min-h-14 min-w-0 items-center gap-3 rounded-2xl border border-accent/35 bg-gradient-to-br from-accent/[.12] to-surface px-3 py-2.5 text-paper hover:border-accent/70">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent" aria-hidden="true"><Dumbbell size={21} /></span>
        <span className="grid min-w-0 flex-1 gap-0.5"><span className="font-semibold">{copy.training}</span><span className="text-xs leading-snug text-muted">{copy.trainingDetail}</span></span>
        <ChevronRight className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      </Link>

      {progress?.goal_reached && (
        <section className="card grid gap-3 border border-accent/40" aria-label="Ziel erreicht">
          <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
            <PartyPopper className="h-6 w-6 text-accent" aria-hidden /> Ziel erreicht!
          </h2>
          <p className="text-muted">Glückwunsch! Wähle deine nächste Herausforderung.</p>
          <div className="grid gap-2 min-[375px]:grid-cols-2">
            {NEXT_GOALS.map((goal) => (
              <button key={goal.key} type="button" className="btn-ghost" disabled={goalBusy} onClick={() => void nextGoal(goal.key)}>
                {goal.label}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className={design.statsGrid}>
        <div className={design.xpTile}><XpBar xp={profile.total_xp} level={profile.level} /></div>

        <section className="card grid min-w-0 content-between gap-3" lang={lang} aria-labelledby="dashboard-streak">
          <div className="flex items-center justify-between gap-2">
            <h2 id="dashboard-streak" className="text-sm font-semibold text-paper">{copy.streak}</h2>
            <Flame className="h-5 w-5 shrink-0 text-accent" aria-hidden />
          </div>
          <div>
            <p className="font-display text-4xl font-extrabold leading-none text-accent">{profile.streak}</p>
            <p className="mt-1 text-xs text-muted">{copy.streakDays}</p>
          </div>
        </section>

        <section className="card grid min-w-0 content-between gap-2" lang={lang} aria-labelledby="dashboard-today">
          <h2 id="dashboard-today" className="text-sm font-semibold text-paper">{copy.today}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="progressbar"
              aria-label={copy.xpMissions}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={todayPercent}
              className="-m-3 shrink-0 scale-75"
            >
              <DayRing done={done} total={total} />
            </div>
            <div className="text-xs text-muted"><span className="font-semibold text-paper">{done} {copy.of} {total} · {todayPercent} %</span><br />{copy.confirmed}{pending > 0 && <><br />{pending} {copy.pending}</>}</div>
          </div>
        </section>
      </div>

      <section lang={lang} aria-labelledby="dashboard-shortcuts">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="dashboard-shortcuts" className="font-display text-2xl font-bold text-paper">{copy.quick}</h2>
          <Link href="/fortschritt" className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-semibold text-accent underline-offset-4 hover:underline">
            {copy.progress} <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <ul className={design.shortcutGrid}>
          {SHORTCUTS.map(({ href, titleKey, descriptionKey, icon: Icon }) => (
            <li key={href} className="min-w-0">
              <Link href={href} className={`${design.shortcut} h-full`}>
                <span className="flex w-full items-center justify-between gap-2 text-accent">
                  <Icon className="h-5 w-5 shrink-0" aria-hidden />
                  <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
                </span>
                <span className="grid min-w-0 gap-1">
                  <span className="break-words font-semibold text-paper">{copy[titleKey]}</span>
                  <span className="break-words text-xs leading-snug text-muted">{copy[descriptionKey]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={design.dashboardGrid}>
        <section className="card grid gap-4" aria-label="Zielfortschritt">
          <div className="flex items-center gap-2">
            <Target className="h-6 w-6 text-accent" aria-hidden />
            <h2 className="font-display text-2xl font-bold">Dein Ziel</h2>
          </div>
          <div>
            <p className="text-lg font-bold text-accent">{goalLabel(profile.goal_primary)}</p>
            <p className="text-sm text-muted">Jede Mission bringt dich deinem Ziel näher!</p>
          </div>
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">Dein langfristiges Ziel</h3>
              <span className="font-display text-xl font-bold">{goalPercent === null ? "–" : `${goalPercent} %`}</span>
            </div>
            <p className="mt-1 text-xs text-muted">{progress?.label ?? "Zielfortschritt derzeit nicht verfügbar"}</p>
            {goalPercent !== null && (
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-bg" role="progressbar" aria-label="Langfristiger Zielfortschritt" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goalPercent}>
                <div className="h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-700" style={{ width: `${goalPercent}%` }} />
              </div>
            )}
            <p className="mt-2 text-xs text-muted">Dieser Wert kommt aus deiner Zielberechnung. Trainingskonstanz und körperliche Veränderung sind nicht dasselbe.</p>
          </div>
        </section>

        <section className="min-w-0" aria-labelledby="heute">
          <h2 id="heute" className="mb-3 font-display text-2xl font-bold text-paper">XP-Missionen mit Nachweis</h2>
          {msg && <p role="alert" className="mb-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">{msg}</p>}
          {success && <p role="status" className="mb-3 rounded-xl bg-green-500/10 p-3 text-sm text-green-400">{success}</p>}
          {missions.length === 0 ? (
            <EmptyState icon={Target} title="Noch keine Missionen" text="Falls nichts erscheint, lade die Seite neu." />
          ) : (
            <ul className="grid gap-3">
              {missions.map((mission) => (
                <MissionCard key={mission.id} m={mission} busy={busy === mission.id} onComplete={openUpload} />
              ))}
            </ul>
          )}
        </section>
      </div>

      {selectedMission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="dashboard-proof-title" className="card max-h-[85dvh] w-full max-w-md space-y-4 overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="dashboard-proof-title" className="font-display text-2xl font-semibold">Mission nachweisen</h2>
                <p className="mt-1 text-sm text-muted">{selectedMission.title}</p>
              </div>
              <button type="button" className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-lg border border-accent/20" onClick={closeUpload} disabled={Boolean(busy)} aria-label="Schließen"><X className="h-5 w-5" aria-hidden /></button>
            </div>
            <p className="text-sm text-white/80">Lade ein Foto oder einen Screenshot hoch. Nach der Adminfreigabe erhältst du deine XP.</p>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { setFile(event.target.files?.[0] ?? null); setMsg(""); }} />
            <button type="button" className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-accent/30 p-6 text-center" onClick={() => inputRef.current?.click()} disabled={Boolean(busy)}>
              <ImagePlus className="h-9 w-9 text-accent" />
              <span className="text-sm font-semibold">{file ? <span className="break-all">{file.name}</span> : "Foto oder Screenshot auswählen"}</span>
              <span className="text-xs text-muted">JPG, PNG oder WEBP · maximal 10 MB</span>
            </button>
            {msg && <p role="alert" className="text-sm text-red-400">{msg}</p>}
            <button type="button" className="btn-primary w-full" disabled={!file || Boolean(busy)} onClick={() => void submitProof()}>
              {busy ? "Nachweis wird hochgeladen..." : "Nachweis zur Prüfung einreichen"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
