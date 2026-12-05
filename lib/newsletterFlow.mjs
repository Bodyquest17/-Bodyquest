import {createHash,randomBytes} from "node:crypto";

export const consentVersion="bodyquest-newsletter-v1";
export const consentText="Ich möchte BodyQuest-News per E-Mail erhalten (Neuigkeiten, Trainingstipps und gelegentliche Aktionen). Ich kann mich jederzeit abmelden.";
const accepted={status:202,result:"PENDING_IF_ELIGIBLE"};
const invalid={status:400,result:"INVALID"};
const unavailable={status:503,result:"UNAVAILABLE"};
const SHA=value=>createHash("sha256").update(value).digest("hex");
const token=()=>randomBytes(32).toString("base64url");
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const emailPattern=/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
const dayMs=24*60*60*1000;

function normalizeEmail(raw){
  if(typeof raw!=="string") return null;
  const email=raw.trim().toLowerCase();
  const local=email.split("@")[0];
  return email.length<=254&&local.length<=64&&!local.startsWith(".")&&!local.endsWith(".")&&!local.includes("..")&&emailPattern.test(email)?email:null;
}
function trustedOrigin(value){
  try{
    const url=new URL(value);
    return url.protocol==="https:"&&url.origin===value?url.origin:null;
  }catch{return null;}
}

/*
 * Contract: store operations are atomic. reservePending must rate-limit by
 * recipient and source with a request budget and never re-enroll active users.
 * Store confirmation/withdrawal digests, not tokens. claimConfirmation
 * atomically expires and consumes the digest, then activates the subscription.
 * removeByDigest atomically removes the address from the audience.
 * No global in-memory production adapter is supplied.
 */
export function createNewsletterFlow({enabled=false,unsubscribeEnabled=false,origin,store,sendConfirmation,now=()=>Date.now()}){
  const site=trustedOrigin(origin);
  const withdrawalReady=unsubscribeEnabled===true&&!!site&&typeof store?.removeByDigest==="function";
  // Enrollment may not create an audience whose withdrawal path is unavailable.
  const enrollmentReady=enabled===true&&withdrawalReady&&
    ["reservePending","claimConfirmation"].every(key=>typeof store[key]==="function")&&
    typeof sendConfirmation==="function";
  return {
    enabled:enrollmentReady,
    unsubscribeEnabled:withdrawalReady,
    async run(body,{source}={}){
      if(!enrollmentReady&&!withdrawalReady) return unavailable;
      if(!body||typeof body!=="object"||Array.isArray(body)) return invalid;
      try{
        if(body.action==="subscribe"){
          if(!enrollmentReady) return unavailable;
          const email=normalizeEmail(body.email);
          if(!email||body.consent!==true) return invalid;
          if(typeof source!=="string"||!/^[a-f0-9]{64}$/.test(source)) return unavailable;
          const confirmation=token(), withdrawal=token(), time=now();
          const reserved=await store.reservePending({
            email,source,consentVersion,requestedAt:time,expiresAt:time+dayMs,
            confirmationDigest:SHA(confirmation),withdrawalDigest:SHA(withdrawal)
          });
          if(reserved){
            // Fragments are not sent in a GET, reverse proxy, or referrer.
            await sendConfirmation({
              to:email, confirmUrl:`${site}/newsletter#confirm=${confirmation}`,
              unsubscribeUrl:`${site}/newsletter#unsubscribe=${withdrawal}`,
            });
          }
          // The result is deliberately identical for known and unknown addresses.
          return accepted;
        }
        if(body.action==="confirm"||body.action==="unsubscribe"){
          if(body.action==="confirm"?!enrollmentReady:!withdrawalReady) return unavailable;
          if(typeof body.token!=="string"||!tokenPattern.test(body.token)) return invalid;
          const digest=SHA(body.token);
          if(body.action==="confirm"){
            const confirmed=await store.claimConfirmation({digest,confirmedAt:now()});
            return confirmed?{status:200,result:"CONFIRMED"}:{status:400,result:"EXPIRED_OR_INVALID"};
          }
          await store.removeByDigest({digest});
          return {status:200,result:"UNSUBSCRIBED_IF_FOUND"};
        }
        return invalid;
      }catch{
        // Never leak provider errors or existence. For requests the success
        // text never claims that a mail was sent, even if delivery failed.
        return body.action==="subscribe"?accepted:unavailable;
      }
    },
  };
}

export function createNewsletterPost({flow,origin,getSource}){
  const site=trustedOrigin(origin);
  const json=(result,status)=>Response.json({result},{status,headers:{"Cache-Control":"no-store"}});
  return async request=>{
    const enrollmentReady=flow.enabled&&typeof getSource==="function";
    if(!site||(!enrollmentReady&&!flow.unsubscribeEnabled)) return json("UNAVAILABLE",503);
    if(request.headers.get("origin")!==site||
       request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase()!=="application/json") return json("INVALID",400);
    const length=request.headers.get("content-length");
    if(length&&(!/^\d{1,5}$/.test(length)||Number(length)>1024)) return json("TOO_LARGE",413);
    const reader=request.body?.getReader();
    if(!reader) return json("INVALID",400);
    let text="", size=0;
    try{
      const decoder=new TextDecoder("utf-8",{fatal:true});
      while(true){
        const {value,done}=await reader.read();
        if(done) break;
        size+=value.byteLength;
        if(size>1024){void reader.cancel();return json("TOO_LARGE",413);}
        text+=decoder.decode(value,{stream:true});
      }
      text+=decoder.decode();
    }catch{return json("INVALID",400);}
    let body;
    try{body=JSON.parse(text);}catch{return json("INVALID",400);}
    try{
      if((body?.action==="subscribe"||body?.action==="confirm")&&!enrollmentReady) return json("UNAVAILABLE",503);
      const source=body?.action==="subscribe"?await getSource(request):undefined;
      const response=await flow.run(body,{source});
      return json(response.result,response.status);
    }catch{return json("UNAVAILABLE",503);}
  };
}
