import { arenaGymAnatomyNotes, getArenaGymTechnique } from "@/lib/arenaGymTechnique.mjs";

export function ArenaExerciseTechnique({slug,instructions,cue}:{slug:string;instructions:string;cue:string}) {
  const technique=getArenaGymTechnique(slug);
  const note=arenaGymAnatomyNotes[slug];
  return <div data-arena-technique-text className="space-y-2 break-words">
    {technique
      ? <ol className="list-decimal space-y-1 pl-5">{technique.steps.map(step=><li key={step}>{step}</li>)}</ol>
      : <p>{instructions}</p>}
    <p className="text-sm text-amber-200">{technique?.cue??cue}</p>
    {note&&<p className="text-xs text-muted">{note.note} <a href={note.source} target="_blank" rel="noopener noreferrer" className="text-accent underline">Fachquelle</a></p>}
  </div>;
}
