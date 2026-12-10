"use client";
import {useEffect,useRef,useState,type MouseEvent} from "react";
import {HealthBarcodeCamera} from "@/components/HealthBarcodeCamera";
import {barcodeFallbackQuery,findVerifiedBarcodeProduct,verifiedNameProductResults,normalizeProductBarcode,parsePublicBarcodeProduct,parsePublicProductResults,publicProductBarcodeUrl,publicProductSearchUrl,type ProductScope,type PublicProduct,type LabelExtras,type LabelModifiers} from "@/lib/public-product-search.mjs";

const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:4});
const names={kcal:"Kalorien",protein:"Eiweiß",carbs:"Kohlenhydrate",fat:"Fett"};
export const extraNames:Record<keyof LabelExtras,string>={sugar:"davon Zucker",saturated:"davon gesättigte Fettsäuren",salt:"Salz",fiber:"Ballaststoffe"};
export function DrinkLabelExtras({extra,upper=[],factor=1,modifiers}:{extra?:LabelExtras;upper?:readonly string[];factor?:number;modifiers?:LabelModifiers}){
  if(!extra)return null;
  const rows=(Object.keys(extraNames) as (keyof LabelExtras)[]).filter(key=>typeof extra[key]==="number");
  if(!rows.length)return null;
  return <dl className="grid gap-1 text-xs text-muted">
    {rows.map(key=><div key={key} className="flex items-start justify-between gap-2">
      <dt className="min-w-0 break-words">{extraNames[key]}</dt>
      <dd className="shrink-0 text-end tabular-nums">{modifiers?.[key]?`${modifiers[key]} `:upper.includes(key)?"≤ ":""}{fmt.format(upper.includes(key)?Math.ceil(extra[key]!*factor*10000-1e-10)/10000:extra[key]!*factor)} g</dd>
    </div>)}
  </dl>;
}

export function HealthPublicProductSearch({scope,query,onUse,barcodeShortcut=0,onUseDrink,onOpenManual}:{scope:ProductScope;query:string;onUse:(result:PublicProduct)=>void;barcodeShortcut?:number;onUseDrink?:(event:MouseEvent<HTMLAnchorElement>,result:PublicProduct)=>void;onOpenManual?:()=>void}){
  const [open,setOpen]=useState(false);
  useEffect(()=>{if(barcodeShortcut>0)setOpen(true);},[barcodeShortcut]);
  const handledShortcut=useRef(0);
  const barcodeSection=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!open||!barcodeShortcut||handledShortcut.current===barcodeShortcut)return;
    const frame=requestAnimationFrame(()=>{
      if(!barcodeSection.current?.getClientRects().length)return;
      handledShortcut.current=barcodeShortcut;
      barcodeSection.current.focus({preventScroll:true});
      barcodeSection.current.scrollIntoView({block:"start"});
    });
    return ()=>cancelAnimationFrame(frame);
  },[open,barcodeShortcut]);
  const [barcode,setBarcode]=useState("");
  const [onlineQuery,setOnlineQuery]=useState(query);
  const [results,setResults]=useState<PublicProduct[]>([]);
  const [selected,setSelected]=useState("");
  const [confirmed,setConfirmed]=useState(false);
  const [loading,setLoading]=useState<"barcode"|"words"|null>(null);
  const [drinkMatch,setDrinkMatch]=useState(false);
  const [message,setMessage]=useState("");
  const [barcodeFallback,setBarcodeFallback]=useState(false);
  const [nameSuggestions,setNameSuggestions]=useState(false);
  const onlineField=useRef<HTMLInputElement>(null);
  const [page,setPage]=useState(0);
  const [more,setMore]=useState(false);
  const request=useRef<AbortController|null>(null);
  const lastSearch=useRef({barcode:0,words:0});
  const product=results.find(item=>item.code===selected);
  const validCode=normalizeProductBarcode(barcode);
  const canBarcode=scope!=="supplements";
  const transferable=product?.food??product?.drink;
  const canSearchOnline=Boolean(publicProductSearchUrl(scope,onlineQuery));
  useEffect(()=>{
    if(barcodeFallback&&!loading&&!results.length)onlineField.current?.focus();
  },[barcodeFallback,loading,results.length]);
  useEffect(()=>{
    request.current?.abort();request.current=null;
    setOnlineQuery(query);
    setDrinkMatch(false);setResults([]);setPage(0);setMore(false);setSelected("");setConfirmed(false);setLoading(null);setMessage("");setBarcodeFallback(false);setNameSuggestions(false);
    return ()=>request.current?.abort();
  },[query,scope]);

  function editOnlineQuery(value:string){
    request.current?.abort();request.current=null;
    setOnlineQuery(value);setLoading(null);setDrinkMatch(false);setResults([]);setSelected("");setConfirmed(false);setMessage("");setPage(0);setMore(false);setBarcodeFallback(false);setNameSuggestions(false);
  }

  async function search(targetPage:number,code?:string,keepPage=false){
    if(request.current)return;
    const verified=code?findVerifiedBarcodeProduct(scope,code):null;
    const href=code?publicProductBarcodeUrl(code):publicProductSearchUrl(scope,onlineQuery,targetPage);
    if(!href)return;
    const type=code?"barcode":"words";
    if(!verified&&Date.now()-lastSearch.current[type]<(code?1200:6100)){setMessage("Bitte warte einen Moment bis zur nächsten Suche.");return;}
    setDrinkMatch(false);setSelected("");setConfirmed(false);setMessage("");setBarcodeFallback(false);setNameSuggestions(false);
    if(!keepPage){setResults([]);setPage(0);setMore(false);}
    if(verified){
      setResults([verified]);setSelected(verified.code);
      setMessage("Exakter Barcode im geprüften BodyQuest-Katalog gefunden.");
      return;
    }
    const controller=new AbortController();
    request.current=controller;lastSearch.current[type]=Date.now();
    setLoading(type);
    const timeout=setTimeout(()=>controller.abort(),7500);
    const read=async(url:string,barcodeRequest=false)=>{
      const response=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});
      if(!response.ok&&!(barcodeRequest&&response.status===404))throw Error("search unavailable");
      return response.status===404?null:await response.json();
    };
    const active=()=>request.current===controller&&!controller.signal.aborted;
    const fallback=code?barcodeFallbackQuery(scope,onlineQuery):null;
    try{
      const raw=await read(href,Boolean(code));
      if(!active())return;
      let data=code?parsePublicBarcodeProduct(raw,code,scope==="foods"?"foods":"drinks"):parsePublicProductResults(raw,scope);
      const alternate=code&&scope==="foods"&&onUseDrink&&!data.products.length
        ?parsePublicBarcodeProduct(raw,code,"drinks"):null;
      if(alternate?.products.length)data=alternate;
      if(code&&data.products.length===0){
        setBarcodeFallback(true);
        const fallbackHref=fallback?publicProductSearchUrl(scope,fallback):null;
        if(!fallbackHref||!fallback||Date.now()-lastSearch.current.words<6100){
          setMessage("Kein exakter Barcode-Treffer. Gib den Produktnamen für die Online-Suche ein oder nutze dein Etikett.");
          return;
        }
        setLoading("words");
        lastSearch.current.words=Date.now();
        // Re-use only the name already entered by the user. Similar results are
        // never selected, treated as a matching barcode or saved automatically.
        const words=parsePublicProductResults(await read(fallbackHref),scope);
        if(!active())return;
        const suggestions=verifiedNameProductResults(scope,fallback,words.products);
        setNameSuggestions(true);setResults(suggestions);
        setMessage(suggestions.length?"Kein exakter Barcode-Treffer. Hier sind Vorschläge zum eingegebenen Namen. Bitte Sorte und EAN vergleichen.":"Kein exakter Barcode- oder Namenstreffer. Prüfe Marke und Sorte oder nutze dein Etikett.");
        return;
      }
      const products=code?data.products:verifiedNameProductResults(scope,onlineQuery,data.products,targetPage);
      if(keepPage&&!products.length){
        setMessage("Auf der angefragten Seite gibt es keine passenden Produkte. Die bisherige Trefferliste bleibt geöffnet.");
        return;
      }
      setDrinkMatch(Boolean(alternate?.products.length));setResults(products);setMore(data.more);setPage(code?0:targetPage);
      if(code&&products.length===1){setSelected(products[0].code);setMessage("Exakter Barcode gefunden. Prüfe die Angaben an der Packung.");}
      if(!products.length)setMessage("Auf dieser Seite gibt es keine passenden Produkte. Prüfe Marke und Sorte.");
    }catch{
      if(request.current!==controller)return;
      if(code)setBarcodeFallback(true);
      const local=!keepPage?verifiedNameProductResults(scope,code?fallback:onlineQuery):[];
      if(local.length){
        setResults(local);
        if(code)setNameSuggestions(true);
        setMessage(code?"Der Barcode konnte online nicht bestätigt werden. Diese Vorschläge stammen aus deinem Suchbegriff, nicht aus dem Barcode.":"Online-Suche gerade nicht erreichbar. Hier sind passende geprüfte Katalogprodukte.");
      }else setMessage(code?"Barcode erkannt, aber kein Treffer geladen. Such nach dem Produktnamen oder nutze dein Etikett.":keepPage?"Seite konnte nicht geladen werden. Die bisherige Trefferliste bleibt geöffnet. Versuch es erneut.":"Online-Suche gerade nicht erreichbar. Die lokale Suche und eigene Etiketten funktionieren weiter.");
    }finally{
      clearTimeout(timeout);
      if(request.current===controller){request.current=null;setLoading(null);}
    }
  }

  return <details open={open} onToggle={event=>setOpen(event.currentTarget.open)} className="rounded-lg border border-accent/20 p-2.5" data-bodyquest-product-web-search={scope}>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Weitere Marken und Sorten online suchen</summary>
    <div className="grid gap-2">
      <p className="text-xs text-muted">Bei der Online-Suche wird nur dein Suchbegriff{canBarcode?" oder Strichcode":""} an <a className="underline" href="https://world.openfoodfacts.org/" target="_blank" rel="noreferrer">Open Food Facts</a> gesendet. Keine Mengen, Profile oder Tagebuchdaten. Die Daten stammen aus einer offenen Datenbank. Prüfe sie an deiner Packung.</p>
      <label className="grid min-w-0 gap-1 text-xs font-semibold">Marke oder Produkt online suchen
        <input ref={onlineField} type="search" autoComplete="off" maxLength={100} placeholder="Z. B. Alpro Barista"
          className="field min-h-11 w-full min-w-0 text-sm" value={onlineQuery} onChange={event=>editOnlineQuery(event.target.value)}
          onKeyDown={event=>{if(event.key==="Enter"&&!event.nativeEvent.isComposing){event.preventDefault();if(canSearchOnline&&!loading)void search(1);}}}/>
      </label>
      {!canSearchOnline&&<p className="text-xs text-muted">Gib für die Namenssuche mindestens zwei Zeichen ein.</p>}
      <button type="button" className="btn-ghost min-h-11 text-sm" disabled={Boolean(loading)||!canSearchOnline}
        onClick={()=>void search(1)}>{loading==="words"?"Online-Suche läuft …":"Online suchen"}</button>
      {canBarcode&&<div ref={barcodeSection} id={scope==="foods"?"health-barcode":undefined} tabIndex={scope==="foods"?-1:undefined} className="grid scroll-m-4 gap-1 border-t border-accent/20 pt-2" data-bodyquest-drink-barcode={scope==="drinks"?true:undefined} data-bodyquest-food-barcode={scope==="foods"?true:undefined}>
        {open&&<HealthBarcodeCamera onCode={code=>{
          if(request.current){request.current.abort();request.current=null;setLoading(null);}
          setBarcode(code);setBarcodeFallback(false);setNameSuggestions(false);setDrinkMatch(false);setResults([]);setSelected("");setConfirmed(false);setPage(0);setMore(false);
          void search(1,code);
        }}/>}
        <label className="grid min-w-0 gap-1 text-xs font-semibold">Strichcode (EAN/GTIN)
          <input type="text" inputMode="numeric" autoComplete="off" maxLength={32} placeholder="Ziffern unter dem Strichcode"
            className="field min-h-11 w-full min-w-0 text-sm" value={barcode} onChange={event=>{
              if(request.current){request.current.abort();request.current=null;setLoading(null);}
              setBarcode(event.target.value);setBarcodeFallback(false);setNameSuggestions(false);setDrinkMatch(false);setResults([]);setMessage("");setSelected("");setConfirmed(false);setPage(0);setMore(false);
            }}/>
        </label>
        {barcode.trim()&&!validCode&&<p className="text-xs text-muted">Der Code muss 8, 12, 13 oder 14 Ziffern und eine gültige Prüfziffer haben.</p>}
        <button type="button" className="btn-ghost min-h-11 text-sm" disabled={Boolean(loading)||!validCode}
          onClick={()=>{if(validCode)void search(1,validCode);}}>{scope==="foods"?"Produkt":"Getränk"} per Strichcode suchen</button>
        {loading==="barcode"&&<p role="status" className="text-xs text-muted">Barcode wird online gesucht …</p>}
      </div>}
      {message&&<p role="status" className="text-xs text-muted">{message}</p>}
      {barcodeFallback&&<div className="flex flex-wrap gap-2" role="group" aria-label="Andere Wege nach der Barcodesuche" data-bodyquest-barcode-next-steps>
        <button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>onlineField.current?.focus()}>Nach Produktnamen suchen</button>
        {onOpenManual&&<button type="button" className="btn-ghost min-h-11 text-xs" onClick={onOpenManual}>Manuelle Eingabe öffnen</button>}
      </div>}
      {results.length>0&&<label className="grid min-w-0 gap-1 text-xs">{nameSuggestions?"Vorschlag zum Namen auswählen":"Suchergebnis auswählen"}
        <select aria-label="Online-Ergebnis auswählen" className="field min-h-11 w-full min-w-0 text-sm" value={selected} disabled={Boolean(loading)}
          onChange={event=>{setSelected(event.target.value);setConfirmed(false)}}>
          <option value="">Bitte auswählen</option>
          {results.map(item=><option key={item.code} value={item.code}>{item.title} · {item.code}</option>)}
        </select>
      </label>}
      {page>0&&(page>1||more)&&<div className="flex flex-wrap gap-2" aria-label="Seiten der Online-Suche">
        {page>1&&<button type="button" disabled={Boolean(loading)} className="btn-ghost min-h-11 text-xs" onClick={()=>void search(page-1,undefined,true)}>Vorherige Seite</button>}
        {more&&<button type="button" disabled={Boolean(loading)} className="btn-ghost min-h-11 text-xs" onClick={()=>void search(page+1,undefined,true)}>Weitere Ergebnisse</button>}
      </div>}
      {product&&<div className="grid gap-1 rounded-lg bg-white/5 p-2.5 text-xs">
        <p className="break-words font-semibold">{product.title} · {product.code}</p>
        <a href={product.link} target="_blank" rel="noreferrer" className="min-h-11 content-center text-accent underline">{product.sourceLabel?`Produkt bei ${product.sourceLabel} ansehen`:"Produkt und Etikett bei Open Food Facts ansehen"}</a>
        {!!product.basis&&Object.keys(product.partial).length>0&&<p className="text-muted">
          Pro {product.basis==="per100ml"?"100 ml":"100 g"}: {(Object.entries(product.partial) as [keyof typeof names,number][]).map(([key,n])=>`${names[key]} ${product.modifiers[key]?product.modifiers[key]+" ":""}${fmt.format(n)} ${key==="kcal"?"kcal":"g"}`).join(" · ")}
        </p>}
        <DrinkLabelExtras extra={product.extra} modifiers={product.modifiers}/>
        {product.marketUnverified&&<p role="status" data-bodyquest-barcode-market-fallback className="text-muted">Barcode gefunden, aber nicht für den deutschen Markt bestätigt. Nur der Produktname ist übernehmbar. Trage die Werte von deiner Packung ein.</p>}
        {drinkMatch&&<p className="text-muted">Als Getränk gefunden. Du kannst es direkt bei Getränke eintragen.</p>}
        {(scope==="drinks"||drinkMatch)&&product.volumeConflict&&<p data-bodyquest-drink-basis-conflict className="text-muted">Online stehen Werte pro 100 g, die Packungsgröße ist aber in ml angegeben. Prüfe die Einheit auf deiner Packung. Es wird nichts umgerechnet oder übernommen.</p>}
        {(scope==="drinks"||drinkMatch)&&Object.values(product.modifiers).some(value=>value==="<"||value==="≤")&&<p className="text-muted">Übernehmbare Obergrenzen bleiben bei Portion und Tageswerten als „höchstens“ markiert.</p>}
        {(scope==="drinks"||drinkMatch)&&Object.values(product.modifiers).some(value=>value==="≈"||value===">"||value==="≥"||value==="?")&&<p className="text-muted">Ungefähre Werte, Mindestwerte oder unklare Angaben werden nicht automatisch übernommen.</p>}
        {transferable?<label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/>
          Ich habe Sorte, Einheit und die angezeigten Werte mit meiner Packung abgeglichen.
        </label>:!product.marketUnverified&&<p className="text-muted">{scope==="supplements"?"Bei Supplements kann die Portion je Packung abweichen. Übernimm die Mikronährstoffe aus deinem Etikett.":"Diese Online-Angaben lassen sich nicht sicher übernehmen. "+(scope==="foods"?"Trage deine Packungswerte manuell ein.":"Du kannst dein Etikett oder nur die Trinkmenge eintragen.")}</p>}
        {drinkMatch&&onUseDrink
          ?transferable&&!confirmed
            ?<button type="button" className="btn-ghost min-h-11 text-sm" disabled>Geprüfte Angaben bei Getränke übernehmen</button>
            :<a href="#health-water" className="btn-ghost min-h-11 text-sm" onClick={event=>onUseDrink(event,product)}>
              {transferable?"Geprüfte Angaben bei Getränke übernehmen":"Getränkenamen übernehmen und Etikett eintragen"}
            </a>
          :<button type="button" className="btn-ghost min-h-11 text-sm" disabled={!!transferable&&!confirmed} onClick={()=>onUse(product)}>
            {transferable?"Geprüfte Angaben übernehmen":"Produktname zur manuellen Eingabe übernehmen"}
          </button>}
      </div>}
      <p className="text-xs text-muted">Online-Daten: <a className="underline" href="https://world.openfoodfacts.org/data" target="_blank" rel="noreferrer">Open Food Facts · ODbL</a>. Der geprüfte BodyQuest-Katalog bleibt davon getrennt.</p>
    </div>
  </details>;
}
