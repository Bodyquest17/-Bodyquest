"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {Bell,Check,Clock3,Droplets,RefreshCw,XCircle} from "lucide-react";
import {PageHeader} from "@/components/PageHeader";
import {getSupabase} from "@/lib/supabase";
import {useProfile} from "@/lib/useProfile";
import {questDay} from "@/lib/adaptiveQuests.mjs";
import {historyDayLabel} from "@/lib/questHistoryCalendar.mjs";
import {
  INBOX_LIMIT,filterQuestInbox,questInboxItems,questInboxKey,questInboxLabels,
  readQuestInboxSeen,updateQuestInboxSeen,type QuestInboxItem,type QuestInboxSeen,type QuestInboxStatus,
} from "@/lib/questInbox.mjs";

const icons={pending:Clock3,approved:Check,rejected:XCircle,done:Check};
const tones={pending:"text-amber-300",approved:"text-accent",rejected:"text-red-300",done:"text-accent"};

export default function NotificationsPage(){
  const {loading,user,profile,error}=useProfile({requireOnboarding:true});
  if(error) return <p role="alert" className="card">{error}</p>;
  if(loading || !user || !profile?.onboarding_done) return <p role="status" className="text-muted">Mitteilungen werden geladen …</p>;
  return <Inbox key={user.id} owner={user.id}/>;
}

function Inbox({owner}:{owner:string}){
  const key=questInboxKey(owner);
  const [items,setItems]=useState<QuestInboxItem[]>([]);
  const [seen,setSeen]=useState<QuestInboxSeen>({});
  const seenRef=useRef<QuestInboxSeen>({});
  const [revision,setRevision]=useState(0);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [unreadOnly,setUnreadOnly]=useState(false);
  const [statusFilter,setStatusFilter]=useState<"all"|QuestInboxStatus>("all");
  const unreadButton=useRef<HTMLButtonElement>(null);
  const allButton=useRef<HTMLButtonElement>(null);
  const [limit,setLimit]=useState(6);

  useEffect(()=>{
    try { if(key) seenRef.current=readQuestInboxSeen(localStorage.getItem(key)); } catch {}
    setSeen(seenRef.current);
  },[key]);

  useEffect(()=>{
    if(!key) return;
    const controller=new AbortController();
    async function load(){
      setFailed(false);
      try {
        const {data,error}=await getSupabase().from("daily_missions")
          .select("id,mission_date,title,status").eq("user_id",owner)
          .order("mission_date",{ascending:false}).order("id",{ascending:false}).limit(INBOX_LIMIT)
          .abortSignal(controller.signal);
        if(controller.signal.aborted) return;
        if(error || !Array.isArray(data)) throw new Error("Mitteilungen nicht verfügbar");
        const list=questInboxItems(data);
        setItems(list);
        const next=updateQuestInboxSeen(seenRef.current,list);
        seenRef.current=next;
        setSeen(next);
        try { if(key) localStorage.setItem(key,JSON.stringify(next)); } catch {}
      } catch {
        if(!controller.signal.aborted) setFailed(true);
      } finally {
        if(!controller.signal.aborted) setReady(true);
      }
    }
    void load();
    return ()=>controller.abort();
  },[key,owner,revision]);

  function mark(ids:string[]){
    const next=updateQuestInboxSeen(seenRef.current,items,ids);
    seenRef.current=next;
    setSeen(next);
    try { if(key) localStorage.setItem(key,JSON.stringify(next)); } catch {}
  }

  const {visible,unread}=filterQuestInbox(items,seen,statusFilter,unreadOnly);
  const day=questDay();

  return <div className="grid gap-3" data-bodyquest-inbox data-bodyquest-inbox-status-filter>
    <PageHeader title="Mitteilungen" subtitle="Der aktuelle Stand deiner letzten Missionen." />
    <Link href="/health#health-water-reminder" className="card flex min-h-11 items-center gap-2 text-sm font-semibold hover:border-accent/70 focus-visible:outline focus-visible:outline-accent">
      <Droplets size={18} className="text-accent" aria-hidden="true"/> Trink-Erinnerung einstellen
    </Link>
    <section className="card grid gap-3" aria-labelledby="inbox-quests">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="inbox-quests" className="flex items-center gap-2 font-display text-xl font-bold"><Bell size={18} className="text-accent" aria-hidden="true"/> Missionen</h2>
        <button type="button" className="btn-ghost min-h-11 gap-1 px-2 text-xs" onClick={()=>{setReady(false);setRevision(n=>n+1);}} disabled={!ready}>
          <RefreshCw size={14} aria-hidden="true"/> Aktualisieren
        </button>
      </div>
      {ready && <>
        <div className="grid gap-1">
          <label htmlFor="inbox-status-filter" className="text-sm font-semibold">Nach Missionsstatus filtern</label>
          <select id="inbox-status-filter" className="field min-h-11 w-full min-w-0 text-sm" value={statusFilter}
            onChange={event=>{setStatusFilter(event.target.value as "all"|QuestInboxStatus);setLimit(6);}}>
            <option value="all">Alle Status</option>
            {Object.entries(questInboxLabels).map(([status,label])=><option key={status} value={status}>{label}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lesestatus">
          <button ref={allButton} type="button" aria-pressed={!unreadOnly} className={`${!unreadOnly?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-xs`} onClick={()=>{setUnreadOnly(false);setLimit(6);}}>Alle</button>
          <button ref={unreadButton} type="button" aria-pressed={unreadOnly} className={`${unreadOnly?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-xs`} onClick={()=>{setUnreadOnly(true);setLimit(6);}}>Ungelesen ({unread.length})</button>
          {unread.length>0 && <button type="button" className="btn-ghost min-h-11 px-2.5 text-xs" onClick={()=>{
            (unreadOnly?unreadButton:allButton).current?.focus();
            mark(unread.map(item=>item.id));
          }}>{statusFilter==="all"?"Alle als gelesen markieren":"Auswahl als gelesen markieren"}</button>}
        </div>
        {failed && <p role="alert" className="text-sm text-red-300">Missionen konnten gerade nicht aktualisiert werden.</p>}
        {!failed && !visible.length && <p role="status" className="text-sm text-muted">{statusFilter==="all"
          ? (unreadOnly?"Keine ungelesenen Mitteilungen.":"Noch keine Nachweise oder abgeschlossenen Missionen.")
          : (unreadOnly?"Keine ungelesenen Mitteilungen für diesen Status.":"Keine Mitteilungen für diesen Status.")}</p>}
        {visible.length>0 && <ul className="grid gap-2">
          {visible.slice(0,limit).map(item=>{
            const Icon=icons[item.status];
            const fresh=seen[item.id]!==item.status;
            return <li key={item.id}>
              <Link href={item.day===day?"/quests#today-quests":"/quests#quest-history"} onClick={()=>mark([item.id])}
                className="flex min-h-11 min-w-0 items-start gap-2 rounded-lg border border-accent/20 p-2.5 hover:border-accent/60 focus-visible:outline focus-visible:outline-accent">
                <Icon size={19} aria-hidden="true" className={`mt-0.5 shrink-0 ${tones[item.status]}`}/>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{questInboxLabels[item.status]}</p>
                  <p className="break-words text-sm text-muted">{item.title}</p>
                  <p className="text-xs text-muted">Mission vom <time dateTime={item.day}>{historyDayLabel(item.day)}</time></p>
                </div>
                {fresh && <span className="shrink-0 rounded-full bg-accent/15 px-2 py-0.5 text-xs text-accent">Neu</span>}
              </Link>
            </li>;
          })}
        </ul>}
        {limit<visible.length && <button type="button" className="btn-ghost min-h-11 text-sm" onClick={()=>setLimit(n=>n+6)}>Weitere Mitteilungen</button>}
      </>}
      {!ready && <p role="status" className="text-sm text-muted">Missionen werden geladen …</p>}
      <p className="text-xs text-muted">Status aus bis zu {INBOX_LIMIT} letzten Missionen. Kein Push-Versand. Gelesen-Markierungen gelten in diesem Browser.</p>
    </section>
  </div>;
}
