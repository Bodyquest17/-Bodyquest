"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Film, Image } from "lucide-react";
import { arenaExerciseHref } from "@/lib/arenaExerciseLink";
import { ArenaTechniqueClip } from "@/components/ArenaTechniqueClip";
import { ArenaExternalTechniqueLink, ArenaTechniqueVideo, hasArenaTechniqueVideo } from "@/components/ArenaTechniqueVideo";
import { getTechniqueClip } from "@/lib/arenaTechniqueClips.mjs";
import { getArenaMuscles, muscleLabels, type ArenaMuscles, type MuscleZone } from "@/lib/arenaMuscles.mjs";

type Region = [MuscleZone,string,boolean?];
const front: Region[] = [
  ["neck","M45 32h10l4 15-9 4-9-4Z"],
  ["delts","M38 43Q24 39 22 55l7 8 9-7 3-10Z",true],
  ["chest","M48 49q-8-4-13 2l-4 12q7 8 17 2Z",true],
  ["biceps","M28 64q-4 0-7-6l-6 21 5 7 9-13Z",true],
  ["forearms","M20 88l-6-6-9 25 4 5 8-11Z",true],
  ["hands","M8 109l-3 1-2 6 3 2 6-7Z",true],
  ["core","M43 69h14l4 26-11 12-11-12Z"],
  ["sides","M31 66l8 4-3 27-9-9 3-10Z",true],
  ["serratus","M32 63l8 4-3 7-5-3-3-3Z",true],
  ["hipflexors","M32 95l13 10-1 6-14-4Z",true],
  ["abductors","M28 93l4 13-9 19-2-9Z",true],
  ["quads","M30 109l13 4-6 34-7 8-8-16 2-17Z",true],
  ["adductors","M45 111l3 5-6 26-3-3Z",true],
  ["shins","M29 163l-5 5 1 32 6-7 3-22Z",true],
  ["feet","M28 199l-3 4-2 5 12-1 3-5-3-3Z",true],
];
const back: Region[] = [
  ["neck","M43 32h14l3 11-10 4-10-4Z"],
  ["delts","M38 43Q24 39 22 55l7 8 9-7 3-10Z",true],
  ["upperback","M49 44l-9-4-6 9 2 14 13 9Z",true],
  ["rotators","M35 51l10 2-1 7-8-3Z",true],
  ["lats","M32 59l15 13-8 16-9-11Z",true],
  ["lowback","M49 72l-10 16-2 9 12-4Z",true],
  ["triceps","M29 64q-6-1-8-7l-6 23 5 6 9-12Z",true],
  ["forearms","M20 88l-6-6-9 25 4 5 8-11Z",true],
  ["hands","M8 109l-3 1-2 6 3 2 6-7Z",true],
  ["abductors","M29 90l9 5-12 13-3-3Z",true],
  ["glutes","M37 97l12-3-1 17-11 6-12-9Z",true],
  ["hamstrings","M28 115l18 1-3 16-9 22-9-5-3-19Z",true],
  ["calves","M28 161q5-4 10 2l-5 23-5 12-6-18Z",true],
  ["feet","M28 199l-3 4-2 5 12-1 3-5-3-3Z",true],
];
const base = "M50 7Q63 7 63 21q0 12-8 15l4 5 16 4q6 4 8 17l5 22 8 21 2 10-4 4-7-10-9-18-8-19-2 13 5 18 5 16-2 26-4 15 3 26-3 15 4 8-8 2-10-3-1-13 1-20-4-18-4-21-4-13-4 13-4 21-4 18 1 20-1 13-10 3-8-2 4-8-3-15 3-26-4-15-2-26 5-16 5-18-2-13-8 19-9 18-7 10-4-4 2-10 8-21 5-22q2-13 8-17l16-4 4-5q-8-3-8-15Q37 7 50 7Z";

function BodyView({regions,name,targets}: {regions:Region[];name:string;targets:ArenaMuscles}) {
  return <div className="min-w-0 text-center">
    <svg viewBox="0 0 100 216" role="presentation" aria-hidden="true" className="mx-auto h-32 w-full max-w-[4.5rem]">
      <path d={base} fill="#27242a" stroke="#887781" strokeWidth="1.25" />
      {regions.map(([zone,d,mirror])=>{
        const main=targets.primary.includes(zone), support=targets.secondary.includes(zone);
        const fill=main?"#dc3548":support?"#9d4557":"#3f3842";
        const stroke=main?"#ff7b83":support?"#ffb0ba":"#635362";
        return <g key={zone} data-muscle-zone={zone} data-muscle-role={main?"primary":support?"support":"neutral"} fill={fill} stroke={stroke} strokeWidth=".8" strokeDasharray={support?"2 1.25":undefined}>
          <path d={d} />{mirror&&<path d={d} transform="translate(100 0) scale(-1 1)" />}
        </g>;
      })}
    </svg>
    <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-wide text-muted">{name}</p>
  </div>;
}

function MuscleAnatomy({targets}: {targets:ArenaMuscles}) {
  const title=targets.kind==="training"?"Primärmuskeln":targets.kind==="mobility"?"Bewegungs- oder Dehnfokus":"Bewegungsfokus";
  return <figure data-bodyquest-exercise-anatomy className="grid min-w-0 flex-[1_1_8.5rem] gap-3 rounded-xl border border-accent/20 bg-black/25 p-2.5">
    <div className="mx-auto grid w-full max-w-36 grid-cols-2 gap-2">
      <BodyView regions={front} name="Vorne" targets={targets}/><BodyView regions={back} name="Hinten" targets={targets}/>
    </div>
    <figcaption className="space-y-2 text-xs">
      <div className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 h-3 w-3 shrink-0 rounded-sm border border-[#ff7b83] bg-[#dc3548]" /><p><strong>{title}:</strong> {targets.primary.map(z=>muscleLabels[z]).join(", ")}</p></div>
      {targets.secondary.length>0&&<div className="flex items-start gap-2"><span aria-hidden="true" className="mt-0.5 h-3 w-3 shrink-0 rounded-sm border border-dashed border-[#ffb0ba] bg-[#9d4557]" /><p><strong>Hilfsmuskeln:</strong> {targets.secondary.map(z=>muscleLabels[z]).join(", ")}</p></div>}
      <p className="text-muted">Vereinfachte Orientierung. Der Fokus kann sich je nach Ausführung ändern.</p>
    </figcaption>
  </figure>;
}

export function ArenaExerciseDetails({slug,label,children,className,summaryClassName,initiallyOpen=false,directLink=false}: {slug:string; label:string; children:ReactNode;className:string;summaryClassName:string;initiallyOpen?:boolean;directLink?:boolean}) {
  const [open,setOpen]=useState(initiallyOpen);
  const target=getArenaMuscles(slug);
  const clip=getTechniqueClip(slug);
  const hasVideo=hasArenaTechniqueVideo(slug);
  const [failedVideo,setFailedVideo]=useState<string|null>(null);
  const showVideo=hasVideo&&failedVideo!==slug;
  return <details data-arena-exercise={slug} className={className} open={open} onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary className={summaryClassName}>{label}{(hasVideo||clip)&&<span className="ml-1.5 inline-flex max-w-full items-center gap-1 rounded border border-accent/30 px-1.5 text-[0.65rem] font-medium text-accent">{showVideo?<Film size={12} aria-hidden="true"/>:<Image size={12} aria-hidden="true"/>}{showVideo?"Technikvideo":"Mini-Clip"}</span>}</summary>
    {open&&showVideo&&<ArenaTechniqueVideo key={slug} slug={slug} onError={()=>setFailedVideo(slug)}/>}
    {open&&slug==="gym-01"&&<ArenaExternalTechniqueLink slug={slug}/>}
    {open&&clip&&!showVideo&&<ArenaTechniqueClip key={slug} clip={clip}/>}
    <div className="mt-2 flex flex-wrap items-start gap-2">
      <div className="min-w-0 flex-[1_1_10rem]">{children}</div>
      {open&&target&&<MuscleAnatomy targets={target}/>}
    </div>
    {open&&directLink&&<Link href={arenaExerciseHref(slug)} className="mt-2 inline-flex min-h-11 items-center text-xs text-accent underline">Übung direkt öffnen</Link>}
  </details>;
}
