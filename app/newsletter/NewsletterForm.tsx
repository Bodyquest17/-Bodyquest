"use client";
import {useEffect,useState} from "react";

type ActionLink={action:"confirm"|"unsubscribe";token:string};
const results:Record<string,string>={
  PENDING_IF_ELIGIBLE:"Wenn die Adresse berechtigt ist, prüfe dein Postfach und bestätige die Anmeldung.",
  CONFIRMED:"Deine Anmeldung ist bestätigt.",
  UNSUBSCRIBED_IF_FOUND:"Falls diese Anmeldung vorhanden war, ist sie jetzt abgemeldet.",
  EXPIRED_OR_INVALID:"Dieser Bestätigungslink ist abgelaufen oder ungültig. Du kannst einen neuen anfordern.",
  INVALID:"Bitte prüfe deine Eingaben.",
  UNAVAILABLE:"Der Newsletter ist derzeit nicht verfügbar.",
};
export function NewsletterForm({consentText}:{consentText:string}){
  const [capabilities,setCapabilities]=useState({enrollment:false,withdrawal:false});
  const [link,setLink]=useState<ActionLink|null>(null);
  const [busy,setBusy]=useState(false);
  const [status,setStatus]=useState("");
  useEffect(()=>{
    // POST requires an explicit button press, not automatic activation a mail scanner could trigger.
    const action=/^#(confirm|unsubscribe)=([A-Za-z0-9_-]{43})$/.exec(location.hash);
    if(action){
      setLink({action:action[1] as ActionLink["action"],token:action[2]});
      history.replaceState(history.state,"",location.pathname+location.search);
    }
    const controller=new AbortController();
    fetch("/api/newsletter",{cache:"no-store",signal:controller.signal})
      .then(async res=>{
        if(!res.ok)return;
        const payload=await res.json();
        if(!controller.signal.aborted)setCapabilities({enrollment:payload.enabled===true,withdrawal:payload.unsubscribeEnabled===true});
      })
      .catch(()=>{});
    return ()=>controller.abort();
  },[]);

  async function send(body:Record<string,unknown>){
    const allowed=body.action==="unsubscribe"?capabilities.withdrawal:capabilities.enrollment;
    if(!allowed||busy) return;
    setBusy(true);setStatus("");
    try{
      const response=await fetch("/api/newsletter",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
      const payload=await response.json();
      setStatus(results[payload.result]??results.UNAVAILABLE);
      if(response.ok&&body.action!=="subscribe")setLink(null);
    }catch{setStatus(results.UNAVAILABLE);}
    finally{setBusy(false);}
  }
  const linkAvailable=link?.action==="unsubscribe"?capabilities.withdrawal:capabilities.enrollment;
  return <section className="grid gap-3">
    {link?(linkAvailable?<button type="button" className="btn-primary" disabled={busy} onClick={()=>void send(link)}>
      {link.action==="confirm"?"Anmeldung bestätigen":"Newsletter abmelden"}
    </button>:<p className="text-sm">{link.action==="unsubscribe"?"Die Abmeldung ist gerade nicht erreichbar.":"Die Bestätigung ist gerade nicht verfügbar."}</p>):capabilities.enrollment?
    <form className="grid gap-3" onSubmit={event=>{
      event.preventDefault();
      const fields=new FormData(event.currentTarget);
      void send({action:"subscribe",email:fields.get("email"),consent:fields.get("consent")==="yes"});
    }}>
      <label className="grid gap-1 text-sm">E-Mail-Adresse<input className="field" name="email" type="email" autoComplete="email" maxLength={254} required/></label>
      <label className="flex items-start gap-2 text-sm"><input name="consent" type="checkbox" value="yes" required/>{consentText}</label>
      <p className="text-xs text-muted">Freiwillig und unabhängig vom Konto. Die Anmeldung gilt erst, nachdem du sie per E-Mail bestätigt hast.</p>
      <button type="submit" className="btn-primary" disabled={busy}>Bestätigung anfordern</button>
    </form>:<p className="text-sm">Die Anmeldung ist noch nicht verfügbar. Dein BodyQuest-Konto wird nicht automatisch angemeldet.</p>}
    {status&&<p role="status" className="text-sm text-accent">{status}</p>}
  </section>;
}
