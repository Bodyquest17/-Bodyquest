"use client";
import {useEffect,useRef,useState} from "react";
import {Camera} from "lucide-react";
import {getSupabase} from "@/lib/supabase";

type Result={ingredients:{name:string;grams:number}[];notes:string};
export function HealthMealPhoto({onResult}:{onResult:(data:Result)=>void}){
  const [enabled,setEnabled]=useState(false);
  const [image,setImage]=useState<{blob:Blob;url:string}|null>(null);
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const request=useRef<AbortController|null>(null);
  const imageSequence=useRef(0);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/health/meal-photo",{signal:controller.signal,cache:"no-store"})
      .then(async r=>{if(r.ok && !controller.signal.aborted) setEnabled((await r.json()).enabled===true);}).catch(()=>{});
    return ()=>{controller.abort();request.current?.abort();imageSequence.current++;};
  },[]);
  useEffect(()=>()=>{if(image) URL.revokeObjectURL(image.url);},[image]);

  async function prepare(file:File|undefined){
    const sequence=++imageSequence.current;
    request.current?.abort();setBusy(false);setConsent(false);setImage(null);setMessage("");
    if(!file) return;
    if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp)$/.test(file.type)){
      setMessage("Bitte JPG, PNG oder WebP bis 15 MB auswählen.");return;
    }
    try{
      const bitmap=await createImageBitmap(file);
      try{
        const scale=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        const ctx=canvas.getContext("2d");if(!ctx) throw Error();
        ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
        const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",.78));
        if(!blob||blob.size>2*1024*1024) throw Error();
        if(sequence===imageSequence.current) setImage({blob,url:URL.createObjectURL(blob)});
      }finally{bitmap.close();}
    }catch{if(sequence===imageSequence.current) setMessage("Das Foto konnte nicht vorbereitet werden. Versuch es mit einem JPG.");}
  }

  async function analyze(){
    if(!image||!consent||!enabled||busy) return;
    const controller=new AbortController();request.current=controller;setBusy(true);setMessage("");
    try{
      const {data}=await getSupabase().auth.getSession();
      if(!data.session?.access_token){setMessage("Bitte melde dich erneut an.");return;}
      const res=await fetch("/api/health/meal-photo",{method:"POST",body:image.blob,signal:controller.signal,
        headers:{"Content-Type":"image/jpeg","Authorization":"Bearer "+data.session.access_token,"X-BodyQuest-Photo-Consent":"1"}});
      if(!res.ok) throw Error();
      const result:Result=await res.json();
      if(controller.signal.aborted) return;
      if(!Array.isArray(result.ingredients)||!result.ingredients.length){
        setMessage("Ich konnte keine Zutaten sicher vorschlagen. Du kannst dein Essen stattdessen beschreiben.");return;
      }
      onResult(result);setMessage("Vorschlag übernommen. Prüfe Zutaten und Gramm unten.");
      setImage(null);setConsent(false);
    }catch{if(!controller.signal.aborted) setMessage("Fotoanalyse gerade nicht möglich. Die Texteingabe funktioniert weiterhin.");}
    finally{if(request.current===controller){request.current=null;setBusy(false);}}
  }

  if(!enabled) return null;
  return <details className="rounded-lg border border-accent/20 p-3">
    <summary className="cursor-pointer font-semibold text-sm"><Camera size={16} className="mr-1 inline" aria-hidden="true"/> Foto einschätzen lassen</summary>
    <div className="mt-2 grid gap-2">
      <label className="text-sm">Mahlzeitenfoto auswählen<input type="file" accept="image/jpeg,image/png,image/webp" capture="environment"
        className="mt-1 block max-w-full text-xs" onChange={event=>{const file=event.target.files?.[0];event.target.value="";void prepare(file);}} /></label>
      {image&&<>
        {/* The object URL points only to this browser's preview. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.url} alt="Vorschau des ausgewählten Essensfotos" className="max-h-44 w-full rounded-lg object-contain"/>
        <label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} />
          <span>Ich möchte dieses Foto zur Analyse an OpenAI senden. Bitte keine Personen oder privaten Details im Bild. Zutaten und Menge sind Schätzungen; verdeckte Zutaten können fehlen.</span></label>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary min-h-11 px-2 text-sm" disabled={!consent||busy} onClick={analyze}>{busy?"Foto wird analysiert …":"Foto analysieren"}</button>
          <button type="button" className="btn-ghost min-h-11 px-2 text-sm" onClick={()=>void prepare(undefined)}>Entfernen</button>
        </div>
      </>}
      {message&&<p role="status" className="text-xs text-muted">{message}</p>}
    </div>
  </details>;
}
