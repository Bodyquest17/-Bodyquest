
"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Dumbbell, ImagePlus, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { QuestHistoryArchive } from "@/components/QuestHistoryArchive";
import { questDay } from "@/lib/adaptiveQuests.mjs";
import { QUEST_PROOF_IMAGE_TYPES, questProofImageErrorKey } from "@/lib/questProofImage.mjs";
import { type Mission } from "@/components/MissionCard";
import { PersonalQuest28 } from "@/components/PersonalQuest28";
import { PersonalQuestWeek } from "@/components/PersonalQuestWeek";
import { TodayQuestList } from "@/components/TodayQuestList";
import { QuestReminder } from "@/components/QuestReminder";
import type {WeeklyQuestNotice} from "@/lib/questReminder.mjs";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import Link from "next/link";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {questProofCopy, type QuestFeedback} from "@/lib/quest-proof-locale";

export default function QuestsPage() {
  const { loading, profile, error } = useProfile({
    requireOnboarding: true
  });

  const {language, direction}=useBodyQuestLocale();
  const copy=questProofCopy[language];

  const [weeklyNotice,setWeeklyNotice]=useState<WeeklyQuestNotice|null>(null);
  const [today, setToday] = useState<Mission[]>([]);
  const [todayState, setTodayState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [busy, setBusy] = useState<string | null>(null);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<{ file:File; url:string } | null>(null);
  const [decodedImage, setDecodedImage] = useState<File|null>(null);
  const [msg, setMsg] = useState<QuestFeedback|null>(null);
  const [success, setSuccess] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrl = imagePreview?.file === file ? imagePreview?.url : null;

  useEffect(() => {
    if (!file) { setImagePreview(null); return; }
    const url = URL.createObjectURL(file);
    setImagePreview({ file,url });
    return () => URL.revokeObjectURL(url);
  },[file]);

  function clearProofImage() {
    setFile(null);
    setDecodedImage(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function selectProofImage(next?: File) {
    if (!next) return;
    clearProofImage();
    const imageError = questProofImageErrorKey(next);
    setMsg(imageError);
    if (!imageError) setFile(next);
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
        setMsg("notesError");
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

    if (!mission) return;

    setSelectedMission(mission);
    clearProofImage();
    setMsg(null);
    setSuccess(false);
  }

  function closeUpload() {
    if (busy) return;
    setSelectedMission(null);
    clearProofImage();
    setMsg(null);
  }

  async function submitProof() {
    if (!selectedMission || !file || decodedImage !== file || busy) return;
    const imageError = questProofImageErrorKey(file);
    if (imageError) { setMsg(imageError); return; }

    const missionId = selectedMission.id;
    setBusy(missionId);
    setMsg(null);
    setSuccess(false);

    let failure: QuestFeedback = "authError";
    try {
      const sb = getSupabase();

      const { data: authData, error: authError } =
        await sb.auth.getUser();

      if (authError || !authData.user) {
        throw new Error("auth");
      }

      const userId = authData.user.id;
      const extension =
        file.type === "image/png"
          ? "png"
          : file.type === "image/webp"
            ? "webp"
            : "jpg";

      const imagePath =
        `${userId}/${missionId}/${crypto.randomUUID()}.${extension}`;

      failure = "uploadError";
      const { error: uploadError } = await sb.storage
        .from("mission-proofs")
        .upload(imagePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (uploadError) {
        throw new Error("upload");
      }

      failure = "submitError";
      const { error: proofError } = await sb.rpc(
        "submit_mission_proof",
        {
          p_mission_id: missionId,
          p_image_path: imagePath
        }
      );

      if (proofError) {
        // Hochgeladenes Foto bei fehlgeschlagener
        // Einreichung möglichst wieder entfernen.
        await sb.storage
          .from("mission-proofs")
          .remove([imagePath]);

        throw new Error("submission");
      }

      setSelectedMission(null);
      clearProofImage();
      setSuccess(true);

      await load();
    } catch {
      setMsg(failure);
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return <p lang={language} dir={direction} className="text-muted">{copy.loading}</p>;
  }

  if (error) {
    return (
      <p lang={language} dir={direction} role="alert" className="text-red-400">
        {copy.profileError}
      </p>
    );
  }

  return (
    <>
      <div lang={language} dir={direction}><PageHeader title={copy.pageTitle} subtitle={copy.subtitle} /></div>

      {msg && !selectedMission && (
        <p lang={language} dir={direction} role="alert" className="mb-3 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">
          {copy[msg]}
        </p>
      )}

      {success && (
        <p lang={language} dir={direction} role="status" className="mb-3 rounded-xl bg-green-500/10 p-3 text-sm text-green-400">
          {copy.success}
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
            lang={language} dir={direction}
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
                  {copy.title}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  <bdi>{selectedMission.title}</bdi>
                </p>
              </div>

              <button
                type="button"
                onClick={closeUpload}
                disabled={Boolean(busy)}
                aria-label={copy.close}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <p className="text-sm text-white/80">
              {copy.instructions}
            </p>

            <input
              ref={inputRef}
              type="file"
              accept={QUEST_PROOF_IMAGE_TYPES.join(",")}
              className="hidden"
              onChange={(e) => selectProofImage(e.target.files?.[0])}
            />

            <button
              type="button"
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-white/30 p-6 text-center"
              onClick={() => inputRef.current?.click()}
              disabled={Boolean(busy)}
            >
              <ImagePlus className="h-9 w-9 text-accent" />

              <span className="text-sm font-semibold">
                {file ? copy.replace : copy.pick}
              </span>

              <span className="text-xs text-muted">
                {copy.formats}
              </span>
            </button>

            {file && previewUrl && <figure className="space-y-2 rounded-xl border border-accent/20 p-3" data-bodyquest-proof-preview>
              <figcaption className="text-sm font-semibold">{copy.preview}</figcaption>
              {/* The blob URL is local to this tab and must not go through an image proxy. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt={copy.alt} className="max-h-40 w-full rounded-lg bg-black/40 object-contain"
                onLoad={() => setDecodedImage(file)}
                onError={() => { setDecodedImage(null); setMsg("decode"); }} />
              <p className="break-all text-xs text-muted"><bdi>{file.name}</bdi></p>
              <button type="button" className="btn-ghost min-h-11 px-2.5 text-sm" disabled={Boolean(busy)}
                onClick={() => { clearProofImage(); setMsg(null); }}>{copy.remove}</button>
            </figure>}

            {msg && (
              <p role="alert" className="text-sm text-red-400">
                {copy[msg]}
              </p>
            )}

            <button
              type="button"
              className="btn-primary w-full"
              disabled={!file || decodedImage !== file || Boolean(busy)}
              onClick={() => void submitProof()}
            >
              {busy ? copy.uploading : copy.submit}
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
      <section lang={language} dir={direction} className="card mt-8 mb-6 p-5" aria-labelledby="arena-title">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-accent/10 p-3 text-accent">
            <Dumbbell size={26} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent">{copy.arenaTag}</p>
            <h2 id="arena-title" className="font-display text-xl font-bold">{copy.arenaTitle}</h2>
            <p className="mt-2 text-sm text-muted">{copy.arenaText}</p>
          </div>
        </div>
        <Link href="/arena" className="btn-primary mt-5 flex min-h-12 w-full items-center justify-center gap-2 text-center">
          {copy.arenaLink} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
