const numeric=(n,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=max;
export const publicProductPageSize=12;
export const publicProductMaxPage=10;
const scopeTags={foods:null,drinks:"en:beverages",supplements:"en:dietary-supplements"};
const optional={sugar:"sugars",saturated:"saturated-fat",salt:"salt",fiber:"fiber"};
const required={kcal:"energy-kcal",protein:"proteins",carbs:"carbohydrates",fat:"fat"};
const stripLabel=(s,max)=>typeof s==="string"?s.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g," ").replace(/\s+/g," ").trim().slice(0,max):"";
function productTitle(rawName,brands){
  const name=stripLabel(rawName,95);
  if(!name)return "";
  const brand=stripLabel((Array.isArray(brands)?brands[0]:"")?.replace?.(/^xx:/i,""),55);
  return (brand&&!name.toLowerCase().includes(brand.toLowerCase())?`${name} · ${brand}`:name).slice(0,120);
}
export function publicProductSearchUrl(scope,raw,page=1){
  if(!Object.hasOwn(scopeTags,scope)||!Number.isInteger(page)||page<1||page>publicProductMaxPage||typeof raw!=="string")return null;
  const query=raw.normalize("NFKC").replace(/[^\p{L}\p{N}\p{M} ]/gu," ").replace(/\s+/g," ").trim().slice(0,80).trim();
  if(query.length<2)return null;
  const target=new URL("https://search.openfoodfacts.org/search");
  // The user's free text is a phrase, never Lucene syntax or a country override.
  target.search=new URLSearchParams({q:`${query.split(" ").slice(0,8).map(word=>`"${word}"`).join(" AND ")} AND countries:"en:germany"${scopeTags[scope]?` AND categories:"${scopeTags[scope]}"`:" AND NOT categories:\"en:beverages\" AND NOT categories:\"en:dietary-supplements\""}`,
    page:String(page),page_size:String(publicProductPageSize),langs:"de",fields:"code,product_name,brands,categories,countries,obsolete,nutrition_data_per,quantity,nutriments"}).toString();
  return target.href;
}
export function parsePublicProductResults(payload,scope){
  if(!Object.hasOwn(scopeTags,scope)||!payload||!Array.isArray(payload.hits))return {products:[],more:false};
  const seen=new Set(),products=[];
  for(const item of payload.hits.slice(0,publicProductPageSize)){
    if(!item||item.obsolete===true||typeof item.code!=="string"||!/^\d{8,14}$/.test(item.code)||seen.has(item.code)
      ||!Array.isArray(item.countries)||!item.countries.includes("en:germany")
      ||!Array.isArray(item.categories)
      ||(scopeTags[scope]?!item.categories.includes(scopeTags[scope]):Object.values(scopeTags).some(tag=>tag&&item.categories.includes(tag))))continue;
    const title=productTitle(item.product_name,item.brands);
    if(!title)continue;
    seen.add(item.code);
    const n=item.nutriments;
    const basis=item.nutrition_data_per==="100ml"?"per100ml":item.nutrition_data_per==="100g"?"per100g":null;
    const partial={};
    const extra={};
    const modifiers={};
    const upper=[];
    const volumeConflict=basis==="per100g"&&typeof item.quantity==="string"
      && /\b\d+(?:[.,]\d+)?\s*(?:ml|cl|dl|l)\b/i.test(item.quantity);
    if(basis&&n&&typeof n==="object"){
      for(const [key,field] of [...Object.entries(required),...Object.entries(optional)]){
        const value=n[field+"_100g"];
        const raw=n[field+"_modifier"]??n[field+"_100g_modifier"];
        const modifier=raw==null||raw===""||raw==="="?null:Object.getOwnPropertyDescriptor({
          "<":"<","≤":"≤","<=":"≤",">":">","≥":"≥",">=":"≥","~":"≈","≈":"≈",
        },typeof raw==="string"?raw.trim():"")?.value??"?";
        if(modifier)modifiers[key]=modifier;
        if(!numeric(value,key==="kcal"?1000:100)||modifier==="?")continue;
        (Object.hasOwn(required,key)?partial:extra)[key]=value;
        if(modifier==="<"||modifier==="≤")upper.push(key);
      }
    }
    const unsupported=Object.keys(modifiers).filter(key=>!upper.includes(key));
    const complete=basis&&Object.keys(required).every(key=>Object.hasOwn(partial,key)&&!unsupported.includes(key));
    // Diary totals can represent a conservative upper bound, not approximate/minimum values.
    const bookableExtra=Object.fromEntries(Object.entries(extra).filter(([key])=>!unsupported.includes(key)));
    // Food logging does not store uncertainty. Only explicit, unqualified per-100 g macros transfer.
    const exactFood=scope==="foods"&&basis==="per100g"&&!volumeConflict&&complete
      &&Object.keys(required).every(key=>!modifiers[key])
      ?{name:title,...partial,source:{kind:"community",href:`https://de.openfoodfacts.org/produkt/${item.code}`,label:"Open Food Facts · mit Etikett verglichen"}}:null;
    products.push({food:exactFood,code:item.code,title,link:`https://de.openfoodfacts.org/produkt/${item.code}`,basis,partial,extra,modifiers,volumeConflict,
      drink:scope==="drinks"&&complete&&!volumeConflict?{name:title,...partial,extra:bookableExtra,upper,basis,source:{kind:"reference",href:`https://de.openfoodfacts.org/produkt/${item.code}`,label:"Open Food Facts · mit Etikett verglichen"}}:null});
  }
  const more=Number.isInteger(payload.page)&&payload.page<publicProductMaxPage&&Number.isInteger(payload.page_count)&&payload.page<payload.page_count;
  return {products,more};
}

// GTIN-8/12/13/14; reject typos locally rather than sending unrelated numbers.
export function normalizeProductBarcode(raw){
  if(typeof raw!=="string"||raw.length>32||!/^\s*[0-9][0-9\s-]*$/.test(raw))return null;
  const code=raw.replace(/[\s-]/g,"");
  if(![8,12,13,14].includes(code.length)||/^0+$/.test(code))return null;
  let sum=0;
  for(let i=code.length-1;i>=0;i--)sum+=Number(code[i])*((code.length-1-i)%2===0?1:3);
  return sum%10===0?code:null;
}
export function publicProductBarcodeUrl(raw){
  const code=normalizeProductBarcode(raw);
  if(!code)return null;
  const url=new URL("https://world.openfoodfacts.org/api/v2/product/"+code);
  url.search=new URLSearchParams({cc:"de",lc:"de",fields:"code,product_name,product_name_de,brands,countries_tags,categories_tags,nutrition_data_per,quantity,nutriments,obsolete"}).toString();
  return url.href;
}
export function parsePublicBarcodeProduct(raw,requested,scope="drinks"){
  const empty={products:[],more:false};
  const wanted=normalizeProductBarcode(requested);
  if(!wanted||(scope!=="drinks"&&scope!=="foods")||!raw||raw.status!==1||!raw.product||
    typeof raw.product!=="object"||Array.isArray(raw.product))return empty;
  const item=raw.product;
  const code=normalizeProductBarcode(item.code??raw.code);
  // Open Food Facts may return a UPC with a leading EAN zero.
  const comparable=value=>normalizeProductBarcode(value)?.replace(/^0+/,"");
  if(!code||comparable(code)!==comparable(wanted)||
    (raw.code!=null&&comparable(raw.code)!==comparable(wanted)))return empty;
  // Do not surface obsolete or ambiguous records.
  if(![undefined,null,false,0,"0",""].includes(item.obsolete))return empty;
  const countries=item.countries_tags, categories=item.categories_tags;
  const product_name=stripLabel(item.product_name_de,95)||item.product_name;
  const brands=typeof item.brands==="string"?item.brands.split(","):[];
  if(Array.isArray(countries)&&countries.includes("en:germany")){
    return parsePublicProductResults({hits:[{...item,code,countries,categories,obsolete:false,product_name,brands}]},scope);
  }
  // Foreign or untagged market: retain an exact named match only, without online nutrition or units.
  if((countries!=null&&(!Array.isArray(countries)||countries.some(tag=>typeof tag!=="string")))||
    !Array.isArray(categories)||!categories.length||categories.some(tag=>typeof tag!=="string"||!tag.trim())||
    categories.includes(scopeTags.supplements)||
    (scope==="drinks")!==categories.includes(scopeTags.drinks))return empty;
  const title=productTitle(product_name,brands);
  if(!title)return empty;
  return {products:[{food:null,drink:null,code,title,link:`https://de.openfoodfacts.org/produkt/${code}`,basis:null,
    partial:{},extra:{},modifiers:{},volumeConflict:false,marketUnverified:true}],more:false};
}


// Small first-party label index. Only the manufacturer's explicit GTIN and
// values per 100 g that match that exact SKU belong here; check current pack.
const verifiedBarcodeRows=[
  {code:"4337256367493",title:"REWE Beste Wahl Knoblauch Siziliana 180 g",
    link:"https://www.rewe.de/shop/p/rewe-beste-wahl-knoblauch-siziliana-180g/2953026",
    aliases:"Knoblauch sizilianische Art Sizilien",partial:{kcal:53,protein:3.5,carbs:1.9,fat:3.1},
    extra:{sugar:1.5,saturated:0.3,fiber:1.8,salt:2.88}},
  {code:"4388860544213",title:"REWE Beste Wahl Knoblauch nach toskanischer Art 180 g",
    link:"https://www.rewe.de/shop/p/rewe-beste-wahl-knoblauch-nach-toskanischer-art-180g/2953035",
    aliases:"Toscana Toskana Toskanisch",partial:{kcal:92,protein:3.6,carbs:9.1,fat:3.4},
    extra:{sugar:3.3,saturated:0.4,salt:2.88}},
];

const barcodeIdentity=value=>normalizeProductBarcode(value)?.replace(/^0+/,"");
function verifiedProduct(row){
  const {code,title,link,partial,extra}=row;
  return {code,title,link,sourceLabel:"REWE · Produktangaben",basis:"per100g",partial:{...partial},extra:{...extra},
    modifiers:{},volumeConflict:false,drink:null,
    food:{name:title,...partial,source:{kind:"label",href:link,label:"REWE · Produktangaben",code}}};
}

export function findVerifiedBarcodeProduct(scope,raw){
  const code=barcodeIdentity(raw);
  if(scope!=="foods"||!code)return null;
  const row=verifiedBarcodeRows.find(row=>barcodeIdentity(row.code)===code);
  return row?verifiedProduct(row):null;
}

export function barcodeFallbackQuery(scope,raw){
  if(typeof raw!=="string"||!/[\p{L}]/u.test(raw)||!publicProductSearchUrl(scope,raw))return null;
  return raw.trim();
}

export function verifiedNameProductResults(scope,raw,online=[],page=1){
  const query=barcodeFallbackQuery(scope,raw);
  if(!query||scope!=="foods"||page!==1)return online;
  function normalize(value){return value.toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}\s]/gu," ");}
  const words=normalize(query).trim().split(/\s+/).slice(0,8);
  const local=verifiedBarcodeRows.filter(row=>{
    const tokens=new Set(normalize(row.title+" "+row.aliases).split(/\s+/));
    return words.every(word=>tokens.has(word));
  }).map(verifiedProduct);
  if(!local.length)return online;
  const localCodes=new Set(local.map(row=>barcodeIdentity(row.code)));
  return [...local,...online.filter(row=>!localCodes.has(barcodeIdentity(row.code)))].slice(0,publicProductPageSize);
}
