const numeric=(n,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=max;
export const publicProductPageSize=12;
export const publicProductMaxPage=10;
const scopeTags={drinks:"en:beverages",supplements:"en:dietary-supplements"};
const optional={sugar:"sugars",saturated:"saturated-fat",salt:"salt",fiber:"fiber"};
const required={kcal:"energy-kcal",protein:"proteins",carbs:"carbohydrates",fat:"fat"};
const stripLabel=(s,max)=>typeof s==="string"?s.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g," ").replace(/\s+/g," ").trim().slice(0,max):"";
export function publicProductSearchUrl(scope,raw,page=1){
  if(!Object.hasOwn(scopeTags,scope)||!Number.isInteger(page)||page<1||page>publicProductMaxPage||typeof raw!=="string")return null;
  const query=raw.normalize("NFKC").replace(/[^\p{L}\p{N}\p{M} ]/gu," ").replace(/\s+/g," ").trim().slice(0,80).trim();
  if(query.length<2)return null;
  const target=new URL("https://search.openfoodfacts.org/search");
  // The user's free text is a phrase, never Lucene syntax or a country override.
  target.search=new URLSearchParams({q:`${query.split(" ").slice(0,8).map(word=>`"${word}"`).join(" AND ")} AND countries:"en:germany" AND categories:"${scopeTags[scope]}"`,
    page:String(page),page_size:String(publicProductPageSize),langs:"de",fields:"code,product_name,brands,categories,countries,obsolete,nutrition_data_per,nutriments"}).toString();
  return target.href;
}
export function parsePublicProductResults(payload,scope){
  if(!Object.hasOwn(scopeTags,scope)||!payload||!Array.isArray(payload.hits))return {products:[],more:false};
  const seen=new Set(),products=[];
  for(const item of payload.hits.slice(0,publicProductPageSize)){
    if(!item||item.obsolete===true||typeof item.code!=="string"||!/^\d{8,14}$/.test(item.code)||seen.has(item.code)
      ||!Array.isArray(item.countries)||!item.countries.includes("en:germany")
      ||!Array.isArray(item.categories)||!item.categories.includes(scopeTags[scope]))continue;
    const name=stripLabel(item.product_name,95);
    if(!name)continue;
    seen.add(item.code);
    const brand=stripLabel((Array.isArray(item.brands)?item.brands[0]:"")?.replace?.(/^xx:/i,""),55);
    const title=(brand&&!name.toLowerCase().includes(brand.toLowerCase())?`${name} · ${brand}`:name).slice(0,120);
    const n=item.nutriments;
    const basis=item.nutrition_data_per==="100ml"?"per100ml":item.nutrition_data_per==="100g"?"per100g":null;
    const partial={};
    const extra={};
    if(basis&&n&&typeof n==="object"){
      for(const [key,field] of Object.entries(required))if(numeric(n[field+"_100g"],key==="kcal"?1000:100))partial[key]=n[field+"_100g"];
      for(const [key,field] of Object.entries(optional))if(numeric(n[field+"_100g"],100))extra[key]=n[field+"_100g"];
    }
    const complete=basis&&Object.keys(required).every(key=>Object.hasOwn(partial,key));
    products.push({code:item.code,title,link:`https://de.openfoodfacts.org/produkt/${item.code}`,basis,partial,extra,
      drink:scope==="drinks"&&complete?{name:title,...partial,extra,basis,source:{kind:"reference",href:`https://de.openfoodfacts.org/produkt/${item.code}`,label:"Open Food Facts · mit Etikett verglichen"}}:null});
  }
  const more=Number.isInteger(payload.page)&&payload.page<publicProductMaxPage&&Number.isInteger(payload.page_count)&&payload.page<payload.page_count;
  return {products,more};
}
