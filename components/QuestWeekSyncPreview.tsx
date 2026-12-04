"use client";

import { Cloud, RefreshCw } from "lucide-react";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import {
  applySyncedQuestWeek, equalQuestWeekSyncPayload, readQuestWeekSyncRow, toQuestWeekSyncPayload,
  type QuestWeekSyncRow,
} from "@/lib/questWeekSync.mjs";
import { weekActivities, weekDays, type WeekSlot } from "@/lib/weeklyQuestPlan.mjs";

type Props = {
  ownerId:string;
  week:WeekSlot[]|undefined;
  stopAdopt:boolean;
  onAdopt:(week:WeekSlot[])=>void;
};

const table="bq_private_week_schedule_v1";

export function QuestWeekSyncPreview({ownerId,week,stopAdopt,onAdopt}:Props) {
  const [consent,setConsent]=useState(false);
  const [remote,setRemote]=useState<QuestWeekSyncRow|null|undefined>(undefined);
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [confirmDelete,setConfirmDelete]=useState(false);
  const localWeek=week ? toQuestWeekSyncPayload(week) : null;
  const same=localWeek&&remote&&equalQuestWeekSyncPayload(localWeek,remote.week);

  function fail(message:string) {
    setRemote(undefined);
    setConfirmDelete(false);
    setNotice(message);
  }

  async function check() {
    if(!consent||busy) return;
    setBusy(true);
    setConfirmDelete(false);
    setNotice("");
    try {
      const result=await getSupabase().from(table).select("week,revision").eq("owner_id",ownerId).maybeSingle();
      if(result.error) throw result.error;
      if(result.data===null) {
        setRemote(null);
        setNotice("Für dieses Konto gibt es noch keinen Online-Plan.");
      } else {
        const value=readQuestWeekSyncRow(result.data);
        if(!value) throw new Error("Unbekanntes Planformat");
        setRemote(value);
        setNotice("Online-Plan geprüft. Dein Browserplan ist unverändert.");
      }
    } catch {
      fail("Online-Plan gerade nicht verfügbar. Dein Browserplan bleibt unverändert.");
    } finally {setBusy(false);}
  }

  async function saveOnline() {
    if(!consent||busy||stopAdopt||remote===undefined||!localWeek||same) return;
    setBusy(true);
    setConfirmDelete(false);
    setNotice("");
    try {
      const revision=crypto.randomUUID();
      const saved=remote===null
        ? await getSupabase().from(table).insert({owner_id:ownerId,week:localWeek,revision}).select("week,revision").single()
        : await getSupabase().from(table).update({week:localWeek,revision})
          .eq("owner_id",ownerId).eq("revision",remote.revision).select("week,revision").maybeSingle();
      if(saved.error||saved.data===null) {
        fail("Der letzte Online-Stand ist unklar. Prüfe ihn erneut. Dein Browserplan bleibt unverändert.");
        return;
      }
      const accepted=readQuestWeekSyncRow(saved.data);
      if(!accepted||accepted.revision!==revision||!equalQuestWeekSyncPayload(accepted.week,localWeek)) throw new Error("Unbekannter Speicherstatus");
      setRemote(accepted);
      setNotice("Zeitpunkte und Sportkategorien online gespeichert. Persönliche Texte und Tagesform bleiben hier.");
    } catch {
      fail("Online-Speicherung nicht bestätigt. Prüfe den Online-Plan erneut. Dein Browserplan bleibt unverändert.");
    } finally {setBusy(false);}
  }

  function adopt() {
    if(!consent||busy||!remote||same||stopAdopt) return;
    const updated=applySyncedQuestWeek(remote.week,week);
    if(!updated) return;
    onAdopt(updated);
    setNotice("Online-Plan in diesem Browser übernommen. Tagesform und offizielle Quests sind unverändert.");
  }

  async function deleteOnline() {
    if(!consent||busy||!confirmDelete||!remote) return;
    setBusy(true);
    setNotice("");
    try {
      const result=await getSupabase().from(table).delete().eq("owner_id",ownerId)
        .eq("revision",remote.revision).select("revision").maybeSingle();
      if(result.error||result.data?.revision!==remote.revision) {
        fail("Löschung nicht bestätigt. Prüfe den Online-Plan erneut. Dein Browserplan bleibt unverändert.");
        return;
      }
      setConfirmDelete(false);
      setRemote(null);
      setNotice("Der Online-Plan wurde gelöscht. Dein Browserplan bleibt erhalten.");
    } catch {
      fail("Löschung nicht bestätigt. Prüfe den Online-Plan erneut. Dein Browserplan bleibt unverändert.");
    } finally {setBusy(false);}
  }

  return <details className="rounded-xl border border-accent/25 p-3" data-bodyquest-week-sync-preview>
    <summary className="cursor-pointer text-sm font-semibold text-accent">Geräteabgleich · Vorschau</summary>
    <div className="mt-3 grid gap-2 text-sm">
      <p className="text-muted">Standardmäßig bleibt alles lokal. Mit dem Geräteabgleich kannst du manuell Sportkategorien und Uhrzeiten nur für dein Konto online speichern. Freie Sportnamen, Tagesform und Einschränkungen werden nicht übertragen.</p>
      <label className="flex min-h-11 items-center gap-2 font-semibold">
        <input type="checkbox" className="h-4 w-4 accent-accent" checked={consent} disabled={busy} onChange={event=>{
          setConsent(event.target.checked);
          setRemote(undefined);
          setConfirmDelete(false);
          setNotice("");
        }}/>
        Geräteabgleich in dieser Sitzung erlauben
      </label>
      {consent&&<>
        <button type="button" className="btn-ghost min-h-11 justify-self-start gap-1.5 px-3 text-xs" disabled={busy} onClick={()=>void check()}>
          <RefreshCw size={14} aria-hidden="true" /> Online-Plan prüfen
        </button>
        {remote&&<>
          <ul aria-label="Online-Plan als Vorschau" className="grid gap-1 rounded-lg border border-accent/15 p-2 text-xs">
            {weekDays.map(({index,short,label})=>{
              const slot=remote.week[index];
              return <li key={label} aria-label={label}><strong>{short}:</strong> {weekActivities[slot.kind]}{slot.time?` · ${slot.time} Uhr`:""}</li>;
            })}
          </ul>
          {same ? <p className="text-xs text-muted">Kategorien und Uhrzeiten stimmen bereits überein.</p> : <p className="text-xs text-muted">Beim Übernehmen werden die gespeicherten Kategorien und Uhrzeiten auf diesem Gerät ersetzt. Ein lokaler Sportname bleibt nur erhalten, wenn der zugehörige Eintrag gleich bleibt.</p>}
        </>}
        {stopAdopt&&<p className="text-xs text-muted">Schließe zuerst die Bearbeitung deines Browserplans.</p>}
        <div className="flex flex-wrap gap-2">
          {remote&&!same&&<button type="button" className="btn-primary min-h-11 px-2.5 text-xs" disabled={busy||stopAdopt} onClick={adopt}>
            Online-Plan hier übernehmen
          </button>}
          {localWeek&&remote!==undefined&&!same&&<button type="button" className="btn-ghost min-h-11 gap-1.5 px-2.5 text-xs" disabled={busy||stopAdopt} onClick={()=>void saveOnline()}>
            <Cloud size={15} aria-hidden="true" /> {remote?"Online-Plan durch Browserplan ersetzen":"Browserplan online speichern"}
          </button>}
        </div>
        {remote&& (confirmDelete ? <div className="grid gap-2 rounded-lg border border-amber-200/30 p-2">
          <p className="text-xs text-amber-200">Nur die gespeicherte Online-Kopie wird gelöscht. Browserpläne bleiben erhalten.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost min-h-11 px-2.5 text-xs" disabled={busy} onClick={()=>void deleteOnline()}>Online-Plan jetzt löschen</button>
            <button type="button" className="btn-ghost min-h-11 px-2.5 text-xs" disabled={busy} onClick={()=>setConfirmDelete(false)}>Abbrechen</button>
          </div>
        </div> : <button type="button" className="btn-ghost min-h-11 justify-self-start px-2.5 text-xs" disabled={busy} onClick={()=>setConfirmDelete(true)}>Online-Kopie löschen…</button>)}
        {busy&&<p className="text-xs text-muted" role="status">Online-Plan wird bearbeitet …</p>}
        {notice&&<p className="text-xs text-muted" role="status">{notice}</p>}
      </>}
      <p className="text-xs text-muted">Abwahl beendet den Zugriff hier. Eine Online-Kopie bleibt bis zur ausdrücklichen Löschung erhalten.</p>
    </div>
  </details>;
}
