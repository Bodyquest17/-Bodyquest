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
    return reps===null&&seconds===null?null:{reps,seconds};
  });
}
export function appendSetLog(previous,count,row){
  if(!Number.isInteger(count)||count<0||count>=20)return normalizeSetLog(previous,count);
  const known=normalizeSetLog(previous,count);
  while(known.length<count)known.push(null);
  return normalizeSetLog([...known,row],count+1);
}
