export const bands = Object.freeze([
  ["Recruit",1,5], ["Athlete",6,10], ["Warrior",11,20], ["Elite",21,35],
  ["Champion",36,50], ["Legend",51,75], ["Immortal",76,100],
].map(([name,from,to])=>Object.freeze({name,from,to})));

export function threshold(level) {
  if(!Number.isInteger(level)||level<1||level>100)return null;
  // Illustrative carry-over of the existing display curve. This is not a server rule.
  return 50*(level-1)*(level+2);
}
export function rank(level) {
  if(threshold(level)===null)return null;
  return bands.find(b=>level>=b.from&&level<=b.to);
}
export function simulate(xp) {
  if(!Number.isSafeInteger(xp)||xp<0)return null;
  let min=1,max=100;
  while(min<max){
    const mid=Math.ceil((min+max)/2);
    if(threshold(mid)<=xp)min=mid;
    else max=mid-1;
  }
  const level=min, band=rank(level), start=threshold(level), next=threshold(level+1);
  const isMax=level===100;
  return {level, rank:band.name, nextRank:bands[bands.indexOf(band)+1]?.name??null,
    percent:isMax?100:Math.floor(100*(xp-start)/(next-start)),
    remaining:isMax?0:next-xp, aboveCap:isMax?xp-start:0};
}
