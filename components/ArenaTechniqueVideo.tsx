"use client";

import { useId } from "react";
import manifest from "@/lib/arena-technique-media.json";

type Clip = typeof manifest[number] & {
  captions?: { src: string; language: string; label: string };
};
const clips: ReadonlyMap<string,Clip> = new Map(
  manifest.map(clip => [clip.slug, clip] as const),
);

export function hasArenaTechniqueVideo(slug:string) {
  return clips.has(slug);
}

export function ArenaTechniqueVideo({slug,onError}:{slug:string;onError:()=>void}) {
  const notesId=useId();
  const clip=clips.get(slug);
  if (!clip) return null;
  return <figure data-arena-technique-video={slug} className="mt-2 overflow-hidden rounded-xl border border-accent/25 bg-black/30">
    <video src={clip.src} poster={clip.poster} aria-label={clip.name} aria-describedby={notesId} onError={onError} playsInline controls preload="none" className="mx-auto block aspect-[9/16] w-full max-w-[16rem] object-contain">
      {clip.captions&&<track kind="captions" src={clip.captions.src} srcLang={clip.captions.language} label={clip.captions.label} default/>}
    </video>
    <figcaption className="space-y-1 px-3 py-2 text-xs">
      <p className="font-semibold text-accent">{clip.name} <span className="font-normal text-muted">· KI-Demo</span></p>
      <p id={notesId}>{clip.notes}</p>
    </figcaption>
  </figure>;
}
