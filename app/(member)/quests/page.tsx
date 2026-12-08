
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Dumbbell, ImagePlus, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { QuestHistoryArchive } from "@/components/QuestHistoryArchive";
import { questDay } from "@/lib/adaptiveQuests.mjs";
import { QUEST_PROOF_IMAGE_TYPES, questProofImageError } from "@/lib/questProofImage.mjs";
import { PHOTO_PROOF_BUCKET, PROOF_ACCEPT, VIDEO_PROOF_BUCKET, VIDEO_PROOF_MAX_MIB, proofMedia, proofPath, videoTypeForSelection } from "@/lib/proofMedia.mjs";
import { type Mission } from "@/components/MissionCard";
import { PersonalQuest28 } from "@/components/PersonalQuest28";
import { PersonalQuestWeek } from "@/components/PersonalQuestWeek";
import { TodayQuestList } from "@/components/TodayQuestList";
import { QuestReminder } from "@/components/QuestReminder";
import type {WeeklyQuestNotice} from "@/lib/questReminder.mjs";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import Link from "next/link";

// Fail closed until the existing photo RPC, private bucket and staging playback are verified.
const videoProofEnabled = process.env.NEXT_PUBLIC_BODYQUEST_MISSION_VIDEOS === "1";

function proofSelectionError(file: File) {
  if (videoProofEnabled && file.type.startsWith("video/")) {
    const format = proofMedia(file.type,file.size);
    return format.error ?? "";
  }
  return questProofImageError(file);
}

export default function QuestsPage() {
  const { loading, profile, error } = useProfile({
    requireOnboarding: true
  });

  const [weeklyNotice,setWeeklyNotice]=useState<WeeklyQuestNotice|null>(null);
  const [today, setToday] = useState<Mission[]>([]);
  const [todayState, setTodayState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<{ file:File; url:string } | null>(null);
  const [previewReadyFile, setPreviewReadyFile] = useState<File|null>(null);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const proofInFlight = useRef(false);
  const proofOwner = useRef<string | null>(null);
  const uploadedVideo = useRef<{file:File; userId:string; missionId:string; path:string} | null>(null);
  const video = videoProofEnabled && Boolean(file?.type.startsWith("video/"));
  const previewUrl = proofPreview?.file === file ? proofPreview?.url : null;

  useEffect(() => {
    if (!file) { setProofPreview(null); return; }
    const url = URL.createObjectURL(file);
    setProofPreview({ file,url });
    return () => URL.revokeObjectURL(url);
  },[file]);

  function clearProofSelection() {
    setFile(null);
    setPreviewReadyFile(null);
    uploadedVideo.current = null;
    if (inputRef.current) inputRef.current.value = "";
  }

  function selectProofFile(next?: File) {
    if (!next) return;
    clearProofSelection();
    const type = videoProofEnabled ? videoTypeForSelection(next.type,next.name) : next.type;
    const selected = type !== next.type ? new File([next],next.name,{type,lastModified:next.lastModified}) : next;
    const imageError = proofSelectionError(selected);
    setMsg(imageError);
    if (!imageError) setFile(selected);
  }

  async function load() {
    const sb = getSupabase();

    const t = await sb.rpc("get_today_missions");

    if (t.error || !Array.isArray(t.data) && t.data !== null) {
      setTodayState("unavailable");
      return;
    }
    const list = (t.data ?? []) as Mission[];
    setToday(list);
    setTodayState("ready");

    if (list.some(mission => mission.status === "rejected")) {
      const { data: notes, error: notesError } = await sb.rpc("get_my_rejection_notes");
      if (notesError) {
        setMsg("Ablehnungsbegründungen konnten nicht aktualisiert werden.");
      } else {
        const noteMap = new Map<string,string|null>(
          (notes ?? []).map((note: {mission_id:string; rejection_note:string|null}) => [note.mission_id,note.rejection_note]),
        );
        setToday(list.map(mission => ({
          ...mission, rejection_note: noteMap.get(mission.id) ?? mission.rejection_note ?? null,
        })));
      }
    }


  }

  useEffect(() => {
    if (profile?.onboarding_done) {
      void load();
    }
  }, [profile?.onboarding_done]);

  function openUpload(id: string) {
    const mission = today.find((m) => m.id === id);

    if (!mission || !profile?.id) return;
    proofOwner.current = profile.id;

    setSelectedMission(mission);
    clearProofSelection();
    setMsg("");
    setSuccess("");
  }

  function closeUpload() {
    if (busy) return;
    setSelectedMission(null);
    clearProofSelection();
    setMsg("");
  }

  async function submitProof() {
    if (!selectedMission || !file || previewReadyFile !== file || proofInFlight.current) return;
    const imageError = proofSelectionError(file);
    if (imageError) { setMsg(imageError); return; }

    const missionId = selectedMission.id;
    const owner = proofOwner.current;
    if (!owner || owner !== profile?.id) { setMsg("Dein Konto hat gewechselt. Öffne den Nachweis neu."); return; }
    proofInFlight.current = true;
    setBusy(missionId);
    setMsg("");
    setSuccess("");

    try {
      const sb = getSupabase();

      const { data: authData, error: authError } =
        await sb.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("Bitte melde dich erneut an.");
      }

      const userId = authData.user.id;
      if (userId !== owner) throw new Error("Dein Konto hat gewechselt. Öffne den Nachweis neu.");
      const format = proofMedia(file.type,file.size);
      if (!("extension" in format)) throw new Error(format.error);
      const cached = uploadedVideo.current;
      const reuse = video && cached?.file === file && cached.userId === userId && cached.missionId === missionId;
      const path = reuse ? cached.path : proofPath(userId, missionId, crypto.randomUUID(), format.extension);
      const bucket = video ? VIDEO_PROOF_BUCKET : PHOTO_PROOF_BUCKET;

      if (!reuse) {
        const { error: uploadError } = await sb.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
        if (uploadError) throw new Error(`Nachweis-Upload: ${uploadError.message}`);
        if (video) uploadedVideo.current = { file,userId,missionId,path };
      }
      const { data: sessionData, error: sessionError } = await sb.auth.getSession();
      if (sessionError || sessionData.session?.user.id !== owner || proofOwner.current !== owner) {
        throw new Error("Dein Konto hat gewechselt. Öffne den Nachweis neu.");
      }
      const submitted = video
        ? await sb.rpc("bq_submit_mission_video",{p_mission_id:missionId,p_video_path:path})
        : await sb.rpc("submit_mission_proof",{p_mission_id:missionId,p_image_path:path});

      if (submitted.error) {
        // Video objects have no client DELETE grant. On retry reuse the upload;
        // a transport failure may be ambiguous about whether submission committed.
        if (!video && submitted.status >= 400 && submitted.status < 500) await sb.storage.from(bucket).remove([path]);
        throw new Error(submitted.error.message);
      }

      setSelectedMission(null);
      clearProofSelection();
      setSuccess(
        `Nachweis eingereicht! Dein ${video ? "Video" : "Foto"} wartet auf die Adminprüfung.`
      );

      await load();
    } catch (err) {
      setMsg(
        err instanceof Error
          ? err.message
          : "Ein Fehler ist aufgetreten."
      );
    } finally {
      proofInFlight.current = false;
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

  return (
    <>
      <PageHeader
        title="Quests"
        subtitle="Jede Mission bringt dich deinem Ziel näher!"
      />

      {msg && !selectedMission && (
        <p role="alert" className="mb-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {msg}
        </p>
      )}

      {success && (
        <p role="status" className="mb-3 rounded-xl bg-green-500/10 p-3 text-sm text-green-400">
          {success}
        </p>
      )}

      {profile && <QuestReminder key={`reminder:${profile.id}`} owner={profile.id} state={todayState} missions={today} weekly={weeklyNotice} />}

      <TodayQuestList missions={today} state={todayState} busy={busy} onComplete={openUpload}
        onRetry={() => { setTodayState("loading"); void load(); }} />

      {profile && <PersonalQuestWeek key={profile.id} profile={profile} onReminderChange={setWeeklyNotice} />}

      {profile && <PersonalQuest28 key={`quest28:${profile.id}`} owner={profile.id} />}

      {selectedMission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="proof-dialog-title"
            className="card max-h-[calc(100dvh-2rem)] w-full max-w-md space-y-4 overflow-y-auto"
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
              {videoProofEnabled ? "Wähle ein Foto, einen Screenshot oder ein kurzes Video als Nachweis." : "Lade ein Foto oder einen Screenshot hoch, der zeigt, dass du die Mission erledigt hast."}
              Nach der Prüfung erhältst du deine XP.
              {videoProofEnabled && " Dein Nachweis ist nicht öffentlich und wird nur für die Prüfung verwendet."}
            </p>

            <input
              ref={inputRef}
              type="file"
              accept={videoProofEnabled ? PROOF_ACCEPT : QUEST_PROOF_IMAGE_TYPES.join(",")}
              className="hidden"
              onChange={(e) => selectProofFile(e.target.files?.[0])}
            />

            <button
              type="button"
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-white/30 p-6 text-center"
              onClick={() => inputRef.current?.click()}
              disabled={Boolean(busy)}
            >
              <ImagePlus className="h-9 w-9 text-accent" />

              <span className="text-sm font-semibold">
                {file ? (videoProofEnabled ? "Andere Datei auswählen" : "Anderes Foto auswählen") : (videoProofEnabled ? "Foto oder Video auswählen" : "Foto oder Screenshot auswählen")}
              </span>

              <span className="text-xs text-muted">
                JPG, PNG oder WEBP · Maximal 10 MB{videoProofEnabled && ` · MP4, MOV oder WEBM bis ${VIDEO_PROOF_MAX_MIB} MB`}
              </span>
            </button>

            {file && previewUrl && <figure className="space-y-2 rounded-xl border border-accent/20 p-3" data-bodyquest-proof-preview>
              <figcaption className="text-sm font-semibold">{video?"Video":"Foto"}-Vorschau · {video && uploadedVideo.current?.file === file ? "privat hochgeladen, Einreichung offen" : "noch nicht hochgeladen"}</figcaption>
              {/* The blob URL is local to this tab and must not go through an image proxy. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {video ? <video key={previewUrl} controls playsInline preload="metadata" src={previewUrl} aria-label="Vorschau des ausgewählten Videos"
                className="max-h-44 w-full rounded-lg bg-black"
                onLoadedMetadata={event=>{
                  const media = event.currentTarget;
                  if (media.videoWidth > 0 && media.videoHeight > 0 && Number.isFinite(media.duration) && media.duration > 0) setPreviewReadyFile(file);
                  else { setPreviewReadyFile(null); setMsg("Dieses Video enthält keine lesbare Videospur. Versuch MP4 oder ein Foto."); }
                }}
                onError={()=>{setPreviewReadyFile(null);setMsg("Dieses Video lässt sich hier nicht öffnen. Versuch MP4 oder ein Foto.");}} /> : <img src={previewUrl} alt="Ausgewählter Missionsnachweis" className="max-h-40 w-full rounded-lg bg-black/40 object-contain"
                onLoad={() => setPreviewReadyFile(file)}
                onError={() => { setPreviewReadyFile(null); setMsg("Dieses Bild kann nicht geöffnet werden. Bitte wähle ein anderes."); }} />}
              <p className="break-all text-xs text-muted">{file.name}</p>
              <button type="button" className="btn-ghost min-h-11 px-2.5 text-sm" disabled={Boolean(busy)}
                onClick={() => { clearProofSelection(); setMsg(""); }}>{video?"Video entfernen":"Foto entfernen"}</button>
            </figure>}

            {msg && (
              <p role="alert" className="text-sm text-red-400">
                {msg}
              </p>
            )}

            <button
              type="button"
              className="btn-primary w-full"
              disabled={!file || previewReadyFile !== file || Boolean(busy)}
              onClick={() => void submitProof()}
            >
              {busy
                ? "Nachweis wird hochgeladen..."
                : "Nachweis zur Prüfung einreichen"}
            </button>
          </div>
        </div>
      )}

      {profile && todayState !== "loading" && (
        <QuestHistoryArchive
          key={`${profile.id}:${today[0]?.mission_date ?? questDay()}`}
          ownerId={profile.id}
          beforeDate={today[0]?.mission_date ?? questDay()}
        />
      )}
      <section className="card mt-8 mb-6 p-5" aria-labelledby="arena-title">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-accent/10 p-3 text-accent">
            <Dumbbell size={26} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">BodyQuest Trainings-Arena</p>
            <h2 id="arena-title" className="font-display text-xl font-bold">Eigene Workouts starten</h2>
            <p className="mt-2 text-sm text-muted">Entdecke Übungen für zu Hause und fürs Gym, dazu Cardio und Mobility.</p>
          </div>
        </div>
        <Link href="/arena" className="btn-primary mt-5 flex min-h-12 w-full items-center justify-center gap-2 text-center">
          Trainings-Arena öffnen <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
