"use client";

import {useId, useState} from "react";
import {Share2} from "lucide-react";
import {arenaExerciseHref} from "@/lib/arenaExerciseLink";

export function ArenaShareExercise({slug,name}:{slug:string;name:string}) {
  const hintId=useId();
  const url=new URL(arenaExerciseHref(slug),"https://body-quest.de").href;
  const [status,setStatus]=useState<"idle"|"copied"|"manual">("idle");
  const [sharing,setSharing]=useState(false);

  async function share() {
    setStatus("idle");
    setSharing(true);
    try {
      if(typeof navigator.share==="function") {
        try {
          await navigator.share({title:name+" | BodyQuest",url});
          return;
        } catch(error) {
          if(error instanceof Error && error.name==="AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        setStatus("copied");
      } catch {
        setStatus("manual");
      }
    } finally {
      setSharing(false);
    }
  }

  return <div className="min-w-0 max-w-full space-y-2" data-arena-exercise-share>
    <button type="button" className="btn-ghost inline-flex min-h-11 items-center gap-2 text-sm" disabled={sharing}
      aria-describedby={hintId} onClick={()=>void share()}>
      <Share2 size={16} aria-hidden="true"/> Übung teilen
    </button>
    <div id={hintId} className="text-xs text-muted" role="status">
      {status==="copied"?"Übungslink kopiert.":status==="manual"?"Hier kannst du den Übungslink manuell kopieren.":""}
    </div>
    {status==="manual"&&<input aria-label="Übungslink" className="field min-w-0 text-sm" type="url" readOnly
      value={url} onFocus={event=>event.currentTarget.select()}/>}
  </div>;
}
