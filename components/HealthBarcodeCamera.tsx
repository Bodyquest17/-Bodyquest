"use client";

import {useEffect,useId,useRef,useState} from "react";
import type {IScannerControls} from "@zxing/browser";
import {normalizeProductBarcode} from "@/lib/public-product-search.mjs";

type Mode = "idle"|"starting"|"live"|"photo";
type Scan = {stream?:MediaStream; controls?:IScannerControls; timer?:number};
const photoLimit=16*1024*1024;

async function createReader(){
  const [{BrowserMultiFormatReader},{BarcodeFormat,DecodeHintType}]=await Promise.all([
    import("@zxing/browser"),import("@zxing/library"),
  ]);
  const hints=new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS,[BarcodeFormat.EAN_13,BarcodeFormat.EAN_8,BarcodeFormat.UPC_A,BarcodeFormat.ITF]);
  hints.set(DecodeHintType.TRY_HARDER,true);
  return new BrowserMultiFormatReader(hints,{delayBetweenScanAttempts:250});
}

function release(scan:Scan|null){
  if(!scan)return;
  if(scan.timer!==undefined)window.clearTimeout(scan.timer);
  scan.controls?.stop();
  scan.stream?.getTracks().forEach(track=>track.stop());
}

export function HealthBarcodeCamera({onCode}:{onCode:(code:string)=>void}){
  const [mode,setMode]=useState<Mode>("idle");
  const [notice,setNotice]=useState("");
  const id=useId();
  const root=useRef<HTMLDivElement>(null);
  const video=useRef<HTMLVideoElement>(null);
  const current=useRef<Scan|null>(null);
  const latestOnCode=useRef(onCode);
  useEffect(()=>{latestOnCode.current=onCode;},[onCode]);

  function stopScan(message=""){
    const scan=current.current;
    current.current=null;
    release(scan);
    if(video.current)video.current.srcObject=null;
    setMode("idle");
    setNotice(message);
  }

  useEffect(()=>{
    // This view stays mounted when another Health section is selected.
    const stopWhenHidden=()=>{
      if(current.current&&(document.hidden||!root.current?.getClientRects().length))stopScan();
    };
    const stopOnPageHide=()=>{if(current.current)stopScan();};
    const observer=new MutationObserver(stopWhenHidden);
    for(let ancestor=root.current?.parentElement;ancestor;ancestor=ancestor.parentElement){
      observer.observe(ancestor,{attributes:true,attributeFilter:["hidden","open"]});
    }
    document.addEventListener("visibilitychange",stopWhenHidden);
    window.addEventListener("pagehide",stopOnPageHide);
    return ()=>{
      observer.disconnect();
      document.removeEventListener("visibilitychange",stopWhenHidden);
      window.removeEventListener("pagehide",stopOnPageHide);
      const scan=current.current;
      current.current=null;
      release(scan);
    };
  },[]);

  function accept(scan:Scan,raw:string){
    if(current.current!==scan)return false;
    const code=normalizeProductBarcode(raw);
    if(!code)return false;
    stopScan("Barcode erkannt: "+code);
    latestOnCode.current(code);
    return true;
  }

  async function startCamera(){
    if(current.current)return;
    if(!navigator.mediaDevices?.getUserMedia){
      setNotice("Die Live-Kamera ist hier nicht verfügbar. Verwende ein Barcode-Foto oder gib die Ziffern ein.");
      return;
    }
    const scan:Scan={};
    current.current=scan;
    setNotice("");
    setMode("starting");
    scan.timer=window.setTimeout(()=>{
      if(current.current===scan)stopScan("Kein Barcode erkannt. Versuche ein scharfes Foto oder gib die Ziffern ein.");
    },35_000);
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});
      if(current.current!==scan){stream.getTracks().forEach(track=>track.stop());return;}
      scan.stream=stream;
      const reader=await createReader();
      if(current.current!==scan||!video.current)return;
      const controls=await reader.decodeFromStream(stream,video.current,(result,_error,scanner)=>{
        if(result&&current.current===scan){scan.controls=scanner;accept(scan,result.getText());}
      });
      if(current.current!==scan){controls.stop();return;}
      scan.controls=controls;
      setMode("live");
    }catch(error){
      if(current.current!==scan)return;
      const denied=error instanceof DOMException&&(error.name==="NotAllowedError"||error.name==="SecurityError");
      stopScan(denied?"Kamerazugriff nicht erlaubt. Du kannst ein Barcode-Foto nutzen oder die Ziffern eingeben.":"Kamera nicht verfügbar. Du kannst ein Barcode-Foto nutzen oder die Ziffern eingeben.");
    }
  }

  async function readPhoto(file:File){
    if(current.current)return;
    if(file.size===0||file.size>photoLimit||file.type&&!/^image\/(?:jpeg|png|webp|heic|heif|avif|gif|bmp)$/i.test(file.type)){
      setNotice("Wähle ein Barcode-Foto bis 16 MB, am besten JPEG oder PNG.");return;
    }
    const scan:Scan={};
    current.current=scan;
    setMode("photo");
    setNotice("");
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();
      image.src=url;
      const [reader]=await Promise.all([createReader(),image.decode()]);
      if(current.current!==scan)return;
      if(image.naturalWidth*image.naturalHeight>24_000_000)throw Error("image too large");
      const result=await reader.decodeFromImageElement(image);
      if(!accept(scan,result.getText())&&current.current===scan)stopScan("Kein gültiger Produktbarcode erkannt. Fotografiere ihn näher oder gib die Ziffern ein.");
    }catch{
      if(current.current===scan)stopScan("Barcode im Foto nicht lesbar. Versuche ein scharfes Foto bei gutem Licht oder gib die Ziffern ein.");
    }finally{URL.revokeObjectURL(url);}
  }

  return <div ref={root} className="grid gap-2 rounded-lg border border-accent/30 p-2.5" data-bodyquest-barcode-camera>
    <p className="text-xs text-muted">Kamera und Fotos bleiben auf deinem Gerät. Nur der erkannte Produktcode wird online gesucht.</p>
    <div className="flex flex-wrap gap-2">
      {mode==="idle"?<button type="button" className="btn-primary min-h-11 px-3 text-sm" onClick={()=>void startCamera()}>Barcode scannen</button>
        :<button type="button" className="btn-ghost min-h-11 px-3 text-sm" onClick={()=>stopScan()}>Abbrechen</button>}
      <input id={id} type="file" accept="image/*" capture="environment" disabled={mode!=="idle"} aria-label="Barcode-Foto verwenden"
        className="peer sr-only" onChange={event=>{
          const file=event.currentTarget.files?.[0];event.currentTarget.value="";if(file)void readPhoto(file);
        }}/>
      <label htmlFor={id} aria-hidden="true" className={`btn-ghost min-h-11 cursor-pointer px-3 text-sm peer-focus-visible:outline peer-disabled:opacity-50 ${mode!=="idle"?"pointer-events-none":""}`}>Barcode-Foto</label>
    </div>
    <div hidden={mode!=="starting"&&mode!=="live"} className="overflow-hidden rounded-lg">
      <video ref={video} playsInline muted autoPlay aria-label="Kameravorschau" className="max-h-64 w-full bg-black object-contain"/>
    </div>
    <p role="status" className="text-xs text-muted">
      {mode==="starting"?"Kamera wird geöffnet …":mode==="live"?"Halte den Barcode ruhig und vollständig ins Bild.":mode==="photo"?"Foto wird auf deinem Gerät gelesen …":notice}
    </p>
  </div>;
}
