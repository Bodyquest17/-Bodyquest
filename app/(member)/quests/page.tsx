
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Dumbbell, History, ImagePlus, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { MissionCard, type Mission } from "@/components/MissionCard";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import Link from "next/link";
import { MissionHistoryOverview } from "@/components/MissionHistoryOverview";
import { AdaptiveQuestPanel } from "@/components/AdaptiveQuestPanel";
import { PROOF_ACCEPT } from "@/lib/proofMedia.mjs";
import { submitMissionProof } from "@/lib/submitMissionProof";

export default function QuestsPage() {
  const { loading, profile, error } = useProfile({
    requireOnboarding: true
  });

  const [today, setToday] = useState<Mission[]>([]);
  const [past, setPast] = useState<Mission[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!profile?.id) return;
    const sb = getSupabase();
    const result = await sb.rpc("get_today_missions");
    if (result.error) {
      setMsg("XP-Missionen konnten nicht geladen werden.");
      return;
    }
    const list = (result.data ?? []) as Mission[];
    setToday(list);

    if (list.some((m) => m.status === "rejected")) {
      const notes = await sb.rpc("get_my_rejection_notes");
      if (!notes.error) {
        const noteMap = new Map<string, string | null>(
          ((notes.data ?? []) as { mission_id: string; rejection_note: string | null }[])
            .map((note) => [note.mission_id, note.rejection_note])
        );
        setToday(list.map((mission) => ({
          ...mission,
          rejection_note: noteMap.get(mission.id) ?? mission.rejection_note ?? null,
        })));
      }
    }

    const date = list[0]?.mission_date;
    if (date) {
      const history = await sb.from("daily_missions").select("*").lt("mission_date", date)
        .order("mission_date", { ascending: false }).limit(60);
      if (history.error) setMsg("Der Missionsverlauf konnte nicht geladen werden.");
      else setPast((history.data ?? []) as Mission[]);
    }
  }, [profile?.id]);

  useEffect(() => {
    if (profile?.onboarding_done) void load();
  }, [profile?.onboarding_done, load]);

  function openUpload(id: string) {
    const mission = today.find((m) => m.id === id);

    if (!mission) return;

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

    const missionId = selectedMission.id;
    setBusy(missionId);
    setMsg("");
    setSuccess("");

    try {
      await submitMissionProof(missionId, file);

      setSelectedMission(null);
      setFile(null);
      setSuccess(
        "Nachweis eingereicht! Nach der Prüfung erhältst du deine XP."
      );

      await load();
    } catch (err) {
      setMsg(
        err instanceof Error
          ? err.message
          : "Ein Fehler ist aufgetreten."
      );
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return <p className="text-muted">Wird geladen...</p>;
  }

  if (error) {
    return (
      <p role="alert" className="text-red-400">
        {error}
      </p>
    );
  }

  const byDate = past.reduce<Record<string, Mission[]>>(
    (acc, m) => {
      (acc[m.mission_date] ??= []).push(m);
      return acc;
    },
    {}
  );

  return (
    <>
      <PageHeader
        title="Quests"
        subtitle="Jede Mission bringt dich deinem Ziel näher!"
      />

      {profile?.onboarding_done && <AdaptiveQuestPanel key={profile.id} profile={profile} />}

      <h2 className="mb-3 mt-8 font-display text-2xl font-semibold">XP-Missionen mit Nachweis</h2>

      {msg && (
        <p role="alert" className="mb-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {msg}
        </p>
      )}

      {success && (
        <p role="status" className="mb-3 rounded-xl bg-green-500/10 p-3 text-sm text-green-400">
          {success}
        </p>
      )}

      <ul className="grid gap-3">
        {today.map((m) => (
          <MissionCard
            key={m.id}
            m={m}
            busy={busy === m.id}
            onComplete={openUpload}
          />
        ))}
      </ul>

      {selectedMission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="proof-dialog-title"
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="proof-dialog-title"
                  className="font-display text-2xl font-semibold"
                >
                  Mission nachweisen
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {selectedMission.title}
                </p>
              </div>

              <button
                type="button"
                onClick={closeUpload}
                disabled={Boolean(busy)}
                aria-label="Schließen"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <p className="text-sm text-white/80">
              Lade ein Foto, einen Screenshot oder ein kurzes Video hoch.
              Achte darauf, dass keine anderen Personen oder privaten Inhalte sichtbar sind.
              Nach der Prüfung erhältst du deine XP.
            </p>

            <input
              ref={inputRef}
              type="file"
              accept={PROOF_ACCEPT}
              className="hidden"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setMsg("");
              }}
            />

            <button
              type="button"
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-white/30 p-6 text-center"
              onClick={() => inputRef.current?.click()}
              disabled={Boolean(busy)}
            >
              <ImagePlus className="h-9 w-9 text-accent" />

              <span className="text-sm font-semibold">
                {file ? file.name : "Foto oder Video auswählen"}
              </span>

              <span className="text-xs text-muted">
                Fotos: JPG, PNG oder WEBP bis 10 MB · Videos: MP4, MOV oder WEBM bis 25 MB
              </span>
            </button>

            {msg && (
              <p role="alert" className="text-sm text-red-400">
                {msg}
              </p>
            )}

            <button
              type="button"
              className="btn-primary w-full"
              disabled={!file || Boolean(busy)}
              onClick={() => void submitProof()}
            >
              {busy
                ? "Nachweis wird hochgeladen..."
                : "Nachweis zur Prüfung einreichen"}
            </button>
          </div>
        </div>
      )}

      {profile?.onboarding_done && <MissionHistoryOverview key={profile.id} userId={profile.id} />}

      <h2 className="mb-3 mt-8 font-display text-2xl font-semibold">
        Frühere Missionen
      </h2>

      {Object.keys(byDate).length === 0 ? (
        <EmptyState
          icon={History}
          title="Noch kein Verlauf"
          text="Ab morgen siehst du hier deine vergangenen Missionen."
        />
      ) : (
        (Object.entries(byDate) as [string, Mission[]][]).map(
          ([date, list]) => (
            <section key={date} className="card mb-3">
              <h3 className="mb-2 font-semibold">
                {new Date(`${date}T12:00:00`).toLocaleDateString(
                  "de-DE",
                  {
                    weekday: "long",
                    day: "numeric",
                    month: "long"
                  }
                )}
              </h3>

              <ul className="grid gap-1 text-sm">
                {list.map((m) => (
                  <li
                    key={m.id}
                    className="flex justify-between gap-3"
                  >
                    <span>{m.title}</span>

                    <span
                      className={
                        (m.status === "done" || m.status === "approved")
                          ? "text-accent"
                          : "text-muted"
                      }
                    >
                      {(m.status === "done" || m.status === "approved")
                        ? `+${m.xp} XP`
                        : m.status === "pending"
                          ? "In Prüfung"
                          : m.status === "rejected"
                            ? "Abgelehnt"
                            : "Offen"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )
        )
      )}
      <section className="card mt-8 mb-6 p-5" aria-labelledby="arena-title">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-accent/10 p-3 text-accent">
            <Dumbbell size={26} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">BodyQuest Trainings-Arena</p>
            <h2 id="arena-title" className="font-display text-xl font-bold">Eigene Workouts starten</h2>
            <p className="mt-2 text-sm text-muted">Noch Energie übrig? Entdecke Bodyweight- und Gym-Übungen und starte dein eigenes Workout.</p>
          </div>
        </div>
        <Link href="/arena" className="btn-primary mt-5 flex min-h-12 w-full items-center justify-center gap-2 text-center">
          Trainings-Arena öffnen <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
