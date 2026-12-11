"use client";

import { useRef, useState } from "react";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { LEADERBOARD_COPY } from "@/lib/leaderboard-locale";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import { X } from "lucide-react";
import { LeaderboardAvatar } from "@/components/LeaderboardAvatar";

export function LeaderboardPortrait({ src, username }: { src: string | null; username: string }) {
  const { language, direction } = useBodyQuestLocale();
  const copy=LEADERBOARD_COPY[language];
  const renderName=(value:string)=>localizeBodyQuestText(language,value,{name:username});
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [unavailable, setUnavailable] = useState(false);

  if (!src) return <LeaderboardAvatar src={null} className="h-20 w-20" />;

  function open() {
    setUnavailable(false);
    dialog.current?.showModal();
    close.current?.focus();
  }

  return <>
    <button ref={trigger} type="button" onClick={open} aria-haspopup="dialog"
      aria-label={renderName(copy[18])}
      className="flex h-20 w-20 shrink-0 cursor-zoom-in rounded-full">
      <LeaderboardAvatar src={src} className="h-20 w-20" />
    </button>
    <dialog lang={language} dir={direction} ref={dialog} onClose={() => trigger.current?.focus()}
      aria-label={renderName(copy[19])}
      className="m-auto w-[min(90vw,32rem)] rounded-2xl border border-accent/30 bg-surface p-3 text-paper backdrop:bg-black/90">
      <div className="flex justify-end pb-2">
        <button ref={close} type="button" onClick={() => dialog.current?.close()} aria-label={copy[20]} className="btn-ghost min-h-11 px-3">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {unavailable ? <p role="status" className="p-3 text-center">{copy[21]}</p> : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={renderName(copy[22])} loading="lazy" referrerPolicy="no-referrer"
          onError={() => setUnavailable(true)} className="mx-auto max-h-[65dvh] w-full rounded-xl object-contain" />
      )}
    </dialog>
  </>;
}
