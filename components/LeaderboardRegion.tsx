"use client";

import {useEffect,useState} from "react";
import {MapPin} from "lucide-react";
import {getSupabase} from "@/lib/supabase";
import {
  GERMAN_REGIONS,leaderboardRegionEnabled,normalizeLeaderboardRegion,parseOwnerLeaderboardRegion,
  parsePublicLeaderboardRegion,type GermanRegion,
} from "@/lib/leaderboardRegion.mjs";

const enabled=leaderboardRegionEnabled(process.env.NEXT_PUBLIC_BODYQUEST_LEADERBOARD_REGION_ENABLE);

function EnabledRegionEditor({profileShared}:{profileShared:boolean}) {
  const [region,setRegion]=useState<GermanRegion|null>(null);
  const [shared,setShared]=useState(false);
  const [load,setLoad]=useState<"loading"|"ready"|"failed">("loading");
  const [status,setStatus]=useState("");
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let current=true;
    async function read() {
      try {
        const {data,error}=await getSupabase().rpc("bq_get_my_leaderboard_region");
        if(!current)return;
        if(error){setLoad("failed");return;}
        const next=parseOwnerLeaderboardRegion(data);
        setRegion(next.region);setShared(next.shared);setLoad("ready");
      } catch {
        if(current)setLoad("failed");
      }
    }
    void read();
    return ()=>{current=false;};
  },[]);

  async function save() {
    if(load!=="ready"||busy)return;
    const publish=region!==null&&shared&&profileShared;
    setBusy(true);setStatus("");
    try {
      const {error}=await getSupabase().rpc("bq_set_my_leaderboard_region",{p_region_code:region,p_share_region:publish});
      if(error){setStatus("Konnte nicht gespeichert werden. Bitte erneut versuchen.");return;}
      setShared(publish);
      setStatus(region===null?"Bundesland gelöscht.":publish?"Bundesland für die Ranglistenanzeige freigegeben.":"Bundesland privat gespeichert.");
    } catch {setStatus("Konnte nicht gespeichert werden. Bitte erneut versuchen.");}
    finally {setBusy(false);}
  }
  return <section className="card grid gap-3" aria-labelledby="leaderboard-region-title">
    <h2 id="leaderboard-region-title" className="font-display text-xl font-semibold">Bundesland im Athletenprofil</h2>
    <p className="text-sm text-muted">Freiwillig und standardmäßig privat. Es wird nur dein ausgewähltes Bundesland verwendet, kein genauer Standort.</p>
    {load==="loading"&&<p className="text-sm text-muted" role="status">Einstellung wird geladen …</p>}
    {load==="failed"&&<p className="text-sm text-muted" role="status">Einstellung nicht verfügbar. Es wird nichts angezeigt.</p>}
    {load==="ready"&&<>
      <label className="grid gap-1 text-sm text-muted">Bundesland (freiwillig)
        <select value={region??""} disabled={busy} className="field min-h-11" onChange={event=>{
          setRegion(normalizeLeaderboardRegion(event.target.value));setShared(false);setStatus("");
        }}>
          <option value="">Kein Bundesland</option>
          {Object.entries(GERMAN_REGIONS).map(([code,label])=><option key={code} value={code}>{label}</option>)}
        </select>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" checked={shared} disabled={busy||!region||(!profileShared&&!shared)}
          onChange={event=>{setShared(event.target.checked);setStatus("");}} className="mt-1"/>
        <span>Mein Bundesland im Ranglistenprofil für angemeldete Mitglieder anzeigen</span>
      </label>
      <p className="text-xs text-muted">Die Anzeige setzt auch ein öffentliches Profil, die Ranglisten-Teilnahme und einen Platz in den aktuellen Top 100 voraus.</p>
      {!profileShared&&<p className="text-xs text-muted">Derzeit ist dein Bundesland nicht sichtbar. Beim Speichern bleibt es privat.</p>}
      <button type="button" className="btn-ghost min-h-11 justify-self-start px-3 text-sm" disabled={busy} onClick={()=>void save()}>
        {busy?"Wird gespeichert …":"Bundesland speichern"}
      </button>
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </>}
  </section>;
}

export function ProfileLeaderboardRegionEditor({profileShared}:{profileShared:boolean}) {
  return enabled?<EnabledRegionEditor profileShared={profileShared}/>:null;
}

function EnabledPublicRegion({athleteId}:{athleteId:string}){
  const [value,setValue]=useState<{id:string;region:string}|null>(null);
  useEffect(()=>{
    let current=true;
    if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(athleteId))return;
    async function read(){
      try {
        const sb=getSupabase();
        const {data:auth,error:authError}=await sb.auth.getSession();
        if(!current||authError||!auth.session)return;
        const {data,error}=await sb.rpc("bq_get_athlete_leaderboard_region",{p_member:athleteId});
        if(!current||error)return;
        const region=parsePublicLeaderboardRegion(data);
        if(region!==null)setValue({id:athleteId,region});
      } catch { /* No public region on failure. */ }
    }
    void read();
    return ()=>{current=false;};
  },[athleteId]);

  return value?.id===athleteId
    ? <p className="flex items-center gap-2 text-sm text-muted" data-bodyquest-leaderboard-region><MapPin size={16} aria-hidden="true"/> Bundesland: {value.region}</p>
    : null;
}

export function AthleteLeaderboardRegion({athleteId}:{athleteId:string}) {
  return enabled?<EnabledPublicRegion key={athleteId} athleteId={athleteId}/>:null;
}
