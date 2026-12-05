export function normalizeArenaExerciseSlug(input:string|null):string|null {
  return input && input.length<=90 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input) ? input : null;
}

export function arenaExerciseHref(slug:string):string {
  return "/arena?uebung="+encodeURIComponent(slug);
}

export function arenaExerciseLoginHref(slug:string):string {
  return "/login?weiter=arena&uebung="+encodeURIComponent(slug);
}

export function accountLoginDestination(query:URLSearchParams):string {
  const section=query.get("weiter");
  if(section==="tipps") return "/pro-tipps";
  if(section==="arena") {
    const slug=normalizeArenaExerciseSlug(query.get("uebung"));
    if(slug) return arenaExerciseHref(slug);
  }
  return "/";
}
