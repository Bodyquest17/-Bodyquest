"use client";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, Megaphone, RefreshCw, Send } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

const PAGE = 40;
const MAX = 2000;
type Message = { id: number; body: string; sent_at: string };
type Direct = Message & { from_team: boolean };
type Athlete = { athlete_id: string; display_name: string; last_message: string | null };
type MailStatus = { is_admin: boolean; is_active: boolean };

function time(value:string) {
  return new Intl.DateTimeFormat("de-DE",{dateStyle:"short",timeStyle:"short"}).format(new Date(value));
}
function textError(error: { code?: string } | null) {
  if (error?.code === "42501") return "Dafür fehlt dir die Freigabe.";
  if (error?.code === "P0001") return "Die Nachricht wurde nicht gesendet. Bitte warte kurz und prüfe den Verlauf.";
  return "Das hat gerade nicht geklappt. Bitte versuche es erneut.";
}

export function BodyQuestPostfach({ admin = false }:{ admin?:boolean }) {
  const { loading,user,error } = useProfile({requireOnboarding:!admin});
  const [status,setStatus] = useState<MailStatus|null>(null);
  const [failed,setFailed] = useState(false);
  const [sessionEnded,setSessionEnded] = useState(false);
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    if (!user || loading) return;
    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((_event, session)=>{
      if (session?.user.id!==user.id) setSessionEnded(true);
    });
    return ()=>subscription.unsubscribe();
  },[user,loading]);
  useEffect(()=>{
    if (!user || loading || sessionEnded) return;
    let active = true;
    setFailed(false);
    setStatus(null);
    void (async () => {
      try {
        const {data,error} = await getSupabase().rpc("bq_mail_status").single<MailStatus>();
        if (error || !data) throw error;
        if (active) setStatus(data);
      } catch {
        if (active) setFailed(true);
      }
    })();
    return ()=>{active=false;};
  },[user,loading,attempt,sessionEnded]);

  if (sessionEnded) return <p className="card">Deine Sitzung hat sich geändert. <a className="text-accent underline" href="/login">Neu anmelden</a></p>;

  return <div className="grid gap-4">
    <PageHeader title={admin?"Athleten-Postfach":"Nachrichten"} subtitle={admin?"Direkt antworten oder alle Athleten in der App informieren.":"Schreib dem BodyQuest-Team. Eure Unterhaltung ist nicht öffentlich."} />
    {error && <p role="alert" className="card">{error}</p>}
    {!error && (failed || status?.is_active === false) && <div className="card grid gap-2">
      <p role="status">Das Postfach ist gerade nicht verfügbar.</p>
      <button className="btn-ghost justify-self-start" onClick={()=>setAttempt(a=>a+1)}>Erneut versuchen</button>
    </div>}
    {!error && !failed && !status && <p role="status" className="text-muted">Postfach wird geladen …</p>}
    {!error && status?.is_active && (admin
      ? status.is_admin ? <AdminInbox/> : <p role="alert" className="card">Dieses Postfach ist nur für freigeschaltete Admins sichtbar.</p>
      : status.is_admin ? <a href="/admin/nachrichten" className="btn-primary">Zum Admin-Postfach</a> : <MemberInbox/>)}
  </div>;
}

function MemberInbox() {
  const [tab,setTab] = useState<"thread"|"news">("thread");
  return <>
    <div className="flex flex-wrap gap-2" aria-label="Ansicht">
      <button className={tab==="thread"?"btn-primary":"btn-ghost"} aria-pressed={tab==="thread"} onClick={()=>setTab("thread")}><Mail size={17} aria-hidden/> Direktnachrichten</button>
      <button className={tab==="news"?"btn-primary":"btn-ghost"} aria-pressed={tab==="news"} onClick={()=>setTab("news")}><Megaphone size={17} aria-hidden/> Ankündigungen</button>
    </div>
    <div hidden={tab!=="thread"}><Thread /></div>
    {tab==="news" && <Announcements />}
  </>;
}

function useMailList<T extends Message>(rpc: "bq_mail_thread"|"bq_mail_announcements", count: number, athleteId?:string) {
  const [items,setItems] = useState<T[]>([]);
  const [more,setMore] = useState(false);
  const [busy,setBusy] = useState(true);
  const [failed,setFailed] = useState(false);
  const revision = useRef(0);
  const load = useCallback(async (before?: number)=>{
    const seq = ++revision.current;
    setBusy(true);
    setFailed(false);
    try {
      const args = {...(athleteId?{p_athlete:athleteId}:{}),...(before?{p_before:before}:{})};
      const {data,error} = await getSupabase().rpc(rpc,args);
      if (seq!==revision.current) return;
      if (error || !Array.isArray(data)) throw error;
      const batch = data.slice(0,count) as T[];
      setItems(previous=>before?[...previous,...batch]:batch);
      setMore(data.length>count);
    } catch {
      if(seq===revision.current) setFailed(true);
    } finally {
      if(seq===revision.current) setBusy(false);
    }
  },[rpc,count,athleteId]);
  useEffect(()=>{
    void load();
    return ()=>{revision.current++;};
  },[load]);
  return {items,more,busy,failed,load};
}

function MessageList<T extends Message>({model,empty,direct,admin=false}: {
  model: ReturnType<typeof useMailList<T>>; empty:string; direct?:boolean; admin?:boolean
}) {
  const {items,more,busy,failed,load} = model;
  return <>
    {failed && <p role="alert" className="text-sm text-red-300">Nachrichten konnten nicht geladen werden.</p>}
    {!busy && !failed && !items.length && <p className="text-sm text-muted">{empty}</p>}
    {items.length>0 && <ol className="grid gap-2" aria-label="Nachrichten, neueste zuerst">
      {items.map(item => {
        const byTeam=direct && (item as unknown as Direct).from_team;
        const own=direct && (admin?byTeam:!byTeam);
        const author=own?"Du":byTeam || !direct?"BodyQuest-Team":"Athlet";
        return <li key={item.id} className={`min-w-0 rounded-xl border p-3 ${own?"border-accent/35 bg-accent/10":"border-white/10 bg-white/5"}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-1"><span className="text-sm font-bold">{author}</span><time dateTime={item.sent_at} className="text-xs text-muted">{time(item.sent_at)}</time></div>
          <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere] text-sm">{item.body}</p>
        </li>;
      })}
    </ol>}
    {busy && <p role="status" className="text-sm text-muted">Lädt …</p>}
    {more && <button type="button" className="btn-ghost" disabled={busy} onClick={()=>{void load(items.at(-1)?.id);}}>Ältere Nachrichten</button>}
  </>;
}

function Thread({athleteId,athleteName}:{athleteId?:string;athleteName?:string}) {
  const model=useMailList<Direct>("bq_mail_thread",PAGE,athleteId);
  const [draft,setDraft] = useState("");
  const [notice,setNotice] = useState("");
  const [sending,setSending] = useState(false);
  const busyRef = useRef(false);

  async function send(e:FormEvent) {
    e.preventDefault();
    const body=draft.trim();
    if (!body || body.length>MAX || busyRef.current) return;
    busyRef.current=true;
    setSending(true);
    setNotice("");
    try {
      const {error} = await getSupabase().rpc("bq_mail_send",{p_body:body,...(athleteId?{p_athlete:athleteId}:{})});
      if (error) {setNotice(textError(error));return;}
      setDraft("");
      setNotice("Nachricht gesendet.");
      void model.load();
    } catch {
      setNotice(textError(null));
    } finally {
      busyRef.current=false;
      setSending(false);
    }
  }
  return <section className="card grid gap-3">
    <div className="flex items-center justify-between gap-2">
      <h2 className="break-all font-display text-lg font-bold">{athleteName??"BodyQuest-Team"}</h2>
      <button className="btn-ghost shrink-0" aria-label="Unterhaltung aktualisieren" disabled={model.busy} onClick={()=>{void model.load();}}><RefreshCw size={17} aria-hidden/></button>
    </div>
    <form className="grid gap-2" onSubmit={send}>
      <label htmlFor="bq-direct-body" className="text-sm font-medium">Deine Nachricht</label>
      <textarea id="bq-direct-body" className="input min-h-24 w-full resize-y" placeholder={athleteId?"Schreib deinem Athleten …":"Wie können wir dir helfen?"} rows={3} maxLength={MAX} value={draft} onChange={e=>setDraft(e.target.value)} disabled={sending} required/>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">{draft.length}/{MAX}</p>
        <button className="btn-primary" disabled={sending || !draft.trim()} type="submit"><Send size={16} aria-hidden/>{sending?"Sendet …":"Senden"}</button>
      </div>
    </form>
    {notice && <p role="status" className="text-sm">{notice}</p>}
    <MessageList model={model} direct admin={!!athleteId} empty="Es gibt noch keine Nachrichten in dieser Unterhaltung."/>
  </section>;
}

function Announcements() {
  const model=useMailList<Message>("bq_mail_announcements",20);
  return <section className="card grid gap-3">
    <h2 className="font-display text-lg font-bold">Ankündigungen</h2>
    <MessageList model={model} empty="Noch keine Ankündigungen vom BodyQuest-Team."/>
  </section>;
}

function AdminInbox() {
  const [broadcast,setBroadcast] = useState(false);
  const [selected,setSelected] = useState<Athlete|null>(null);
  return <>
    <button className={broadcast?"btn-ghost justify-self-start":"btn-primary justify-self-start"} type="button" aria-expanded={broadcast} onClick={()=>setBroadcast(b=>!b)}>
      <Megaphone size={18} aria-hidden/> {broadcast?"Rundnachricht schließen":"Nachricht an alle"}
    </button>
    {broadcast && <Broadcast/>}
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <AthleteDirectory selected={selected?.athlete_id} select={setSelected}/>
      {selected && <Thread key={selected.athlete_id} athleteId={selected.athlete_id} athleteName={selected.display_name}/>}
    </div>
  </>;
}

function AthleteDirectory({selected,select}:{selected?:string; select:(athlete:Athlete)=>void}) {
  const [query,setQuery] = useState("");
  const [search,setSearch] = useState("");
  const [page,setPage] = useState(0);
  const [entries,setEntries] = useState<Athlete[]>([]);
  const [busy,setBusy] = useState(true);
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    let active=true;
    setBusy(true);
    setFailed(false);
    setEntries([]);
    void (async()=>{
      try {
        const {data,error} = await getSupabase().rpc("bq_mail_athletes",{p_search:search,p_offset:page*25});
        if(error || !Array.isArray(data)) throw error;
        if(active) setEntries(data);
      } catch {
        if(active) setFailed(true);
      } finally {
        if(active) setBusy(false);
      }
    })();
    return ()=>{active=false;};
  },[search,page,attempt]);

  return <section className="card grid gap-2">
    <h2 className="font-display text-lg font-bold">Athleten</h2>
    <form className="flex flex-wrap gap-2" onSubmit={e=>{e.preventDefault();setPage(0);setSearch(query.trim());setAttempt(a=>a+1);}}>
      <label className="sr-only" htmlFor="bq-athlete-search">Athleten suchen</label>
      <input className="input min-w-0 flex-1" id="bq-athlete-search" placeholder="Name" value={query} maxLength={80} onChange={e=>setQuery(e.target.value)}/>
      <button className="btn-ghost" type="submit">Suchen</button>
    </form>
    {busy && <p role="status" className="text-sm text-muted">Athleten laden …</p>}
    {failed && <p role="alert" className="text-sm text-red-300">Athleten konnten nicht geladen werden.</p>}
    {!busy && !failed && !entries.length && <p className="text-sm text-muted">Keine Athleten gefunden.</p>}
    <ul className="grid gap-1">
      {entries.slice(0,25).map(a=><li key={a.athlete_id}><button type="button" aria-pressed={selected===a.athlete_id} onClick={()=>select(a)} className={`min-h-11 w-full rounded-lg px-2 text-left [overflow-wrap:anywhere] ${selected===a.athlete_id?"bg-accent/15 text-accent":"hover:bg-white/10"}`}>
        <span className="block font-semibold">{a.display_name}</span>
        {a.last_message && <span className="block text-xs text-muted">Letzte Nachricht: {time(a.last_message)}</span>}
      </button></li>)}
    </ul>
    <div className="flex flex-wrap gap-2">
      {page>0 && <button className="btn-ghost" disabled={busy} onClick={()=>setPage(p=>p-1)}>Zurück</button>}
      {entries.length>25 && <button className="btn-ghost" disabled={busy} onClick={()=>setPage(p=>p+1)}>Weitere Athleten</button>}
    </div>
  </section>;
}

function Broadcast() {
  const [draft,setDraft] = useState("");
  const [review,setReview] = useState(false);
  const [sending,setSending] = useState(false);
  const [notice,setNotice] = useState("");
  const lock=useRef(false);
  async function send() {
    if(!review || lock.current || !draft.trim()) return;
    lock.current=true;
    setSending(true);
    setNotice("");
    try {
      const {data,error}=await getSupabase().rpc("bq_mail_broadcast",{p_body:draft.trim()});
      if(error || typeof data!=="number") {setNotice(textError(error));return;}
      setNotice(`Veröffentlicht für ${data} ${data===1?"Athletenkonto":"Athletenkonten"}.`);
      setDraft("");
      setReview(false);
    } catch {
      setNotice(textError(null));
    } finally {
      lock.current=false;
      setSending(false);
    }
  }
  return <section className="card grid gap-3" aria-label="Rundnachricht erstellen">
    <h2 className="font-display text-lg font-bold">Nachricht an alle</h2>
    <p className="text-sm text-muted">Erscheint bei allen aktuell registrierten Athleten unter „Ankündigungen“. Es werden keine E-Mails oder Push-Nachrichten verschickt.</p>
    {review ? <>
      <p className="rounded-lg border border-accent/40 p-3 whitespace-pre-wrap [overflow-wrap:anywhere]">{draft.trim()}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" disabled={sending} onClick={()=>setReview(false)}>Bearbeiten</button>
        <button type="button" className="btn-primary" disabled={sending} onClick={()=>{void send();}}>{sending?"Veröffentlicht …":"An alle senden"}</button>
      </div>
    </>:<form className="grid gap-2" onSubmit={e=>{e.preventDefault();if(draft.trim()){setNotice("");setReview(true);}}}>
      <label htmlFor="bq-broadcast-body" className="text-sm font-medium">Text der Ankündigung</label>
      <textarea id="bq-broadcast-body" className="input min-h-24 w-full resize-y" rows={3} maxLength={MAX} value={draft} onChange={e=>setDraft(e.target.value)} required/>
      <button type="submit" className="btn-primary justify-self-start" disabled={!draft.trim()}>Vorschau</button>
    </form>}
    {notice && <p role="status" className="text-sm">{notice}</p>}
  </section>;
}
