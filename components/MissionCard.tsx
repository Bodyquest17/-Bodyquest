
"use client";

import {
  Activity,
  Apple,
  Check,
  Clock3,
  Dumbbell,
  Lightbulb,
  Moon,
  Target,
  XCircle,
} from "lucide-react";

import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {localizeBodyQuestText} from "@/lib/bodyquest-locale-format";
import {questProofCopy, questProofCategories, questProofDifficulties} from "@/lib/quest-proof-locale";

export type Mission = {
  id: string;
  mission_date: string;
  category: string;
  title: string;
  description: string;
  difficulty: number;
  xp: number;
  status:
    | "open"
    | "pending"
    | "approved"
    | "rejected"
    | "done";
  why: string | null;
  rejection_note?: string | null;
};

const ICONS = {
  kraft: Dumbbell,
  cardio: Activity,
  ernaehrung: Apple,
  regeneration: Moon,
  disziplin: Target,
} as const;

type MissionCardProps = {
  m: Mission;
  busy: boolean;
  onComplete?: (id: string) => void;
};

export function MissionCard({
  m,
  busy,
  onComplete,
}: MissionCardProps) {
  const {language,direction}=useBodyQuestLocale();
  const copy=questProofCopy[language];
  const category=Object.hasOwn(questProofCategories,m.category) ? questProofCategories[m.category as keyof typeof questProofCategories] : null;
  const difficulty=questProofDifficulties[m.difficulty];
  const format=(value:number)=>new Intl.NumberFormat(language).format(value);
  const Icon =
    ICONS[m.category as keyof typeof ICONS] ?? Target;

  const done =
    m.status === "done" ||
    m.status === "approved";

  const pending = m.status === "pending";
  const rejected = m.status === "rejected";

  return (
    <li lang={language} dir={direction}
      className={`card grid gap-3 ${
        done ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <Icon
          className="mt-1 h-7 w-7 shrink-0 text-accent"
          aria-hidden
        />

        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">
            {category ? copy[category] : <bdi>{m.category}</bdi>}
            {difficulty && <> · {copy[difficulty]}</>}
            {" · "}
            {format(m.xp)} XP
          </p>

          <h3 className="font-display text-2xl font-semibold leading-tight">
            <bdi>{m.title}</bdi>
          </h3>

          <p className="mt-1 text-sm text-white/90">
            <bdi>{m.description}</bdi>
          </p>
        </div>
      </div>

      {m.why && (
        <p className="flex gap-2 rounded-xl bg-bg p-3 text-sm text-muted">
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0 text-accent"
            aria-hidden
          />

          <span>
            <strong className="text-white">
              {copy.why}
            </strong>{" "}
            <bdi>{m.why}</bdi>
          </span>
        </p>
      )}

      {done && (
        <p className="flex items-center gap-2 font-semibold text-accent">
          <Check className="h-5 w-5" />
          {localizeBodyQuestText(language, copy.done, {xp:m.xp})}
        </p>
      )}

      {pending && (
        <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-yellow-400">
            <Clock3 className="h-5 w-5" />
            {copy.reviewing}
          </p>

          <p className="mt-2 text-sm text-white/80">
            {copy.reviewInfo}
          </p>
        </div>
      )}

      {rejected && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-red-400">
            <XCircle className="h-5 w-5" />
            {copy.rejected}
          </p>

          <p className="mt-2 text-sm text-white/90">
            <strong>{copy.reason}</strong>{" "}
            {m.rejection_note ? <bdi>{m.rejection_note}</bdi> : copy.noReason}
          </p>

          <p className="mt-2 text-sm text-muted">
            {copy.tryAgain}
          </p>
        </div>
      )}

      {onComplete && !done && !pending && (
        <button
          type="button"
          className="btn-primary"
          disabled={busy}
          onClick={() => onComplete(m.id)}
        >
          {busy
            ? copy.working
            : rejected
              ? copy.retryProof
              : copy.upload}
        </button>
      )}
    </li>
  );
}
