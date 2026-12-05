"use client";

const clips: ReadonlyMap<string,{src:string; poster:string; name:string; notes:string}> = new Map([
  ["bodyweight-06", {
    src:"/arena-media/kniebeugen-technik-v1.mp4",
    poster:"/arena-media/kniebeugen-technik-v1.webp",
    name:"Kniebeuge ohne Gewicht",
    notes:"Hände locker vor der Brust zusammenhalten. Füße am Boden lassen, Hüfte und Knie gemeinsam beugen und dich kontrolliert aufrichten.",
  }],
]);

export function hasArenaTechniqueVideo(slug:string) {
  return clips.has(slug);
}

export function ArenaTechniqueVideo({slug,onError}:{slug:string;onError:()=>void}) {
  const clip=clips.get(slug);
  if (!clip) return null;
  return <figure data-arena-technique-video={slug} className="mt-2 overflow-hidden rounded-xl border border-accent/25 bg-black/30">
    <video src={clip.src} poster={clip.poster} aria-label={clip.name} onError={onError} playsInline controls preload="none" className="mx-auto block aspect-[9/16] w-full max-w-[16rem] object-contain"/>
    <figcaption className="space-y-1 px-3 py-2 text-xs">
      <p className="font-semibold text-accent">{clip.name} <span className="font-normal text-muted">· KI-Demo</span></p>
      <p>{clip.notes}</p>
    </figcaption>
  </figure>;
}
