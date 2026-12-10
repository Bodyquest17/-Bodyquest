const maxReps=100,maxSeconds=600;
export function repSuggestion(target){
  if(typeof target!=="string")return null;
  const match=/^([1-9]\d?)(?:\s*[-–]\s*([1-9]\d?))?$/.exec(target.trim());
  if(!match||match[2]&&Number(match[2])<Number(match[1]))return null;
  return Number(match[1]);
}
export function normalizeSetLog(input,count){
  if(!Array.isArray(input)||!Number.isInteger(count)||count<1||count>20)return [];
  return input.slice(0,count).map(row=>{
    if(!row||typeof row!=="object")return null;
    const reps=Number.isInteger(row.reps)&&row.reps>=1&&row.reps<=maxReps?row.reps:null;
    const seconds=Number.isInteger(row.seconds)&&row.seconds>=1&&row.seconds<=maxSeconds?row.seconds:null;
    const weightKg=typeof row.weightKg==="number"&&Number.isFinite(row.weightKg)&&row.weightKg>=0&&row.weightKg<=1000&&parseSetWeight(String(row.weightKg))!==null?row.weightKg:null;
    return reps===null&&seconds===null&&weightKg===null?null:{reps,seconds,...(weightKg===null?{}:{weightKg})};
  });
}
export function appendSetLog(previous,count,row){
  if(!Number.isInteger(count)||count<0||count>=20)return normalizeSetLog(previous,count);
  const known=normalizeSetLog(previous,count);
  while(known.length<count)known.push(null);
  return normalizeSetLog([...known,row],count+1);
}

export function normalizeSetDigits(value){
  return value.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16));
}
export function parseSetWeight(value){
  if(typeof value!=="string")return null;
  const normalized=normalizeSetDigits(value.trim()).replace(/[،٫,]/g,".");
  return /^\d{1,4}(?:\.\d{1,2})?$/.test(normalized)&&Number(normalized)<=1000?Number(normalized):null;
}
export function replaceSetLog(previous,count,index,row){
  const known=normalizeSetLog(previous,count);
  if(!Number.isInteger(index)||index<0||index>=count||count>20)return known;
  while(known.length<count)known.push(null);
  known[index]=row;
  return normalizeSetLog(known,count);
}

/** Only an explicitly started set can finish. Caller consumes the active slug immediately. */
export function finishArenaSet(activeSlug,slug,count,previous,row,preset,now){
  if(activeSlug!==slug||!slug||!Number.isInteger(count)||count<0||count>=20)return null;
  const left=preset*1000;
  return {count:count+1,log:appendSetLog(previous,count,row),rest:{preset,left,deadline:now+left}};
}
