const MS_DAY = 86_400_000;

function dated(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10)===value ? ms : null;
}

export function toLocalProgressDate(today) {
  return `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
}

export function measurementTimeline(rows, metric, range, today) {
  const end=dated(today);
  const boundary=range==="all" || end===null ? -Infinity : end-Math.max(0,range-1)*MS_DAY;
  const byDay=new Map();
  for (const row of rows) {
    const ms=dated(row.log_date), raw=row[metric];
    if (ms===null || ms<boundary || end!==null && ms>end || raw===null || raw===undefined || typeof raw!=="number" && (typeof raw!=="string" || !raw.trim())) continue;
    const value=Number(raw);
    if (!Number.isFinite(value) || value<0) continue;
    byDay.set(ms,{date:row.log_date,value,ms});
  }
  return [...byDay.values()].sort((a,b)=>a.ms-b.ms);
}

export function chartCoordinates(points) {
  if (!points.length) return [];
  let min=points[0].value,max=min;
  for (const point of points) {
    min=Math.min(min,point.value);
    max=Math.max(max,point.value);
  }
  const span=max-min;
  const first=points[0].ms,last=points.at(-1).ms;
  return points.map(point=>({...point,
    x:first===last?150:12+(point.ms-first)/(last-first)*276,
    y:span===0?61:102-(point.value-min)/span*82,
  }));
}
