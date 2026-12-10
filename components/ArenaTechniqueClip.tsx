"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  clipProgress, sampleTechniquePose, TECHNIQUE_CLIP_MS, type ClipPoint, type ClipPose, type TechniqueClipData,
} from "@/lib/arenaTechniqueClips.mjs";

function Scene({scene}: {scene: TechniqueClipData["scene"]}) {
  const seat = scene === "seatStand" || scene === "seatKnee";
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M24 199H236" stroke="#6b5b3e" strokeWidth="1.25" />
    {seat && <path d="M72 196v-58h61v58M73 135v-42m-2 51h63" stroke="#857862" strokeWidth="5" />}
    {scene==="frontWall" && <path d="M188 29v168m3-155 11-8m-11 34 11-8m-11 34 11-8m-11 34 11-8m-11 34 11-8m-11 34 11-8" stroke="#77634a" strokeWidth="3" />}
    {scene==="rearWall" && <path d="M83 29v168M69 42l10-8M69 68l10-8M69 94l10-8m-10 34 10-8m-10 34 10-8m-10 34 10-8" stroke="#77634a" strokeWidth="3" />}
    {scene==="rail" && <path d="M168 104h33m-6 2v88" stroke="#857862" strokeWidth="5" />}
    {scene==="mat" && <path d="M40 195h190" stroke="#a68b57" strokeWidth="4" />}
  </g>;
}

const pts = (...points: ClipPoint[]) => points.map(([x,y])=>`${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
const midpoint = ([x,y]:ClipPoint,[x2,y2]:ClipPoint):ClipPoint => [(x+x2)/2,(y+y2)/2];
const shift = ([x,y]:ClipPoint, dx:number, dy:number):ClipPoint => [x+dx,y+dy];
function Figure({clip,pose,farPose,position}: {clip:TechniqueClipData;pose:ClipPose;farPose?:ClipPose;position:number}) {
  const [head,shoulder,hip,elbow,hand,knee,heel,toe]=pose;
  const rear = (p:ClipPoint) => shift(p,-6,2);
  const fixedRear = clip.supportPose ?? pose;
  const farHand=farPose?.[4]??rear(hand);
  const [leftGrip,rightGrip]=hand[0]<=farHand[0]?[hand,farHand]:[farHand,hand];
  const gripCenter=midpoint(leftGrip,rightGrip);
  const torsoShoulder=clip.facing==="front"&&farPose?midpoint(shoulder,farPose[1]):shoulder;
  const torsoHip=clip.facing==="front"&&farPose?midpoint(hip,farPose[2]):hip;
  const {from,to,amount}=clipProgress(position);
  const a=amount*amount*(3-2*amount);
  const lerp=(x:number,y:number)=>x+(y-x)*a;
  const control=midpoint(torsoShoulder,torsoHip);
  const curve=clip.torsoCurve?lerp(clip.torsoCurve[from],clip.torsoCurve[to]):0;
  const torso=`M${torsoHip.join(" ")} Q${control[0]} ${control[1]+curve} ${torsoShoulder.join(" ")}`;
  const handTip:ClipPoint|undefined=clip.handTips?[
    lerp(clip.handTips[from][0],clip.handTips[to][0]),lerp(clip.handTips[from][1],clip.handTips[to][1]),
  ]:undefined;
  const neck:ClipPoint = [head[0]*.36+torsoShoulder[0]*.64,head[1]*.36+torsoShoulder[1]*.64];
  const gripAngle = Math.atan2(hand[1]-elbow[1],hand[0]-elbow[0])*180/Math.PI;
  const face = clip.facing==="up" ? [head[0]-2,head[1]-6] : clip.facing==="front" ? [head[0],head[1]+1] : [head[0]+5,head[1]-2];
  return <svg viewBox="0 0 260 219" role="img" aria-label={`Schematische Figur: ${clip.title}`} className="mx-auto block h-[8.75rem] w-full max-w-[16rem] sm:h-[10.25rem]">
    <path d="M25 168H235M25 133H235M25 98H235M25 63H235" stroke="#d7bb78" strokeOpacity=".09" strokeDasharray="3 5"/>
    <Scene scene={clip.scene}/>
    {clip.equipmentPaths?.map(path=><path key={path} d={path} fill="none" stroke="#857862" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>)}
    {clip.dynamicLine==="shoes-to-hands"&&<polyline points={pts(hand,midpoint(heel,toe),farHand)} fill="none" stroke="#88a69a" strokeWidth="2" data-clip-band/>}
    {clip.dynamicLine==="knees-between"&&farPose&&<polyline points={pts(midpoint(hip,knee),midpoint(farPose[2],farPose[5]))} fill="none" stroke="#88a69a" strokeWidth="3" data-clip-band/>}
    {clip.walkingPoles&&[farHand,hand].map(([x,y],index)=><path key={index} d={`M${x} ${y}L${x-26} 195`} fill="none" stroke="#857862" strokeWidth="3" strokeLinecap="round" data-clip-walking-pole/>)}
    {clip.dynamicLine==="hands-between"&&<polyline points={pts(hand,farHand)} fill="none" stroke="#88a69a" strokeWidth="2" data-clip-band/>}
    {clip.recoveryPad&&<g data-clip-recovery-pad={clip.recoveryPad.kind} fill="#506a62" stroke="#88a69a" strokeWidth="1.5">
      <circle cx={clip.recoveryPad.at[0]} cy={clip.recoveryPad.at[1]} r={clip.recoveryPad.kind==="ball"?5:10}/>
      {clip.recoveryPad.kind==="roller"&&<circle cx={clip.recoveryPad.at[0]} cy={clip.recoveryPad.at[1]} r="4" fill="none"/>}
    </g>}
    {clip.pedalPlates&&<g data-clip-pedals stroke="#84969d" strokeWidth="4">
      {[farPose?[farPose[6],farPose[7]]:[rear(heel),rear(toe)],[heel,toe]].map(([h,t],i)=><polyline key={i} points={pts(shift(h,-3,4),shift(t,3,4))} />)}
    </g>}
    {clip.leverPivots&&<g data-clip-levers stroke="#84969d" strokeWidth="3" fill="none">
      {clip.leverPivots.map((pivot,index)=><polyline key={index} points={pts(index===0?hand:farHand,pivot)} />)}
    </g>}
    {clip.battleRopeAnchor&&<g data-clip-rope-waves fill="none" stroke="#88a69a" strokeWidth="2.25">
      {[farHand,hand].map(([x,y],index)=>{
        const [ax,ay]=clip.battleRopeAnchor!;
        const rise=(129-y)*.65+7;
        return <path key={index} d={`M${x} ${y} C${x+16} ${y+rise} ${x+20} ${y-rise} ${x+35} ${y+23} S${ax-15} ${ay-8+index*3} ${ax} ${ay}`} />;
      })}
    </g>}
    {clip.jumpRopeArc&&<path data-clip-jump-rope d={`M${hand.join(" ")} Q130 ${lerp(clip.jumpRopeArc[from],clip.jumpRopeArc[to])} ${farHand.join(" ")}`}
      fill="none" stroke="#88a69a" strokeWidth="2" />}
    {clip.cableAnchors?.map((anchor,index)=>anchor&&<polyline key={index} points={pts(anchor,index===0?hand:farHand)} fill="none" stroke="#84969d" strokeWidth="2" data-clip-cable/>)}
    {clip.pad==="knees"&&farPose&&<rect x={Math.min(knee[0],farPose[5][0])-1} y={Math.min(knee[1],farPose[5][1])-6} width={Math.max(6,Math.abs(knee[0]-farPose[5][0])+2)} height="12" rx="3" fill="#648d83"/>}
    {clip.pad==="heels"&&<path d={`M${heel[0]-7} ${heel[1]+6}h18`} stroke="#648d83" strokeWidth="4" strokeLinecap="round"/>}
    {clip.footPlate&&<path d={`M${toe[0]-11} ${toe[1]+10}l22 -24`} stroke="#84969d" strokeWidth="5" strokeLinecap="round" data-clip-foot-plate/>}
    {clip.ankleRoller&&<circle cx={heel[0]+4} cy={heel[1]-7} r="5" stroke="#84969d" strokeWidth="2" fill="#435359" data-clip-ankle-roller/>}
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#685340" strokeWidth="8">
        <polyline points={farPose?pts(farPose[2],farPose[5],farPose[6],farPose[7]):pts(rear(hip),rear(fixedRear[5]),rear(fixedRear[6]),rear(fixedRear[7]))} />
        <polyline points={farPose?pts(farPose[1],farPose[3],farPose[4]):pts(rear(shoulder),rear(elbow),rear(hand))} />
      </g>
      <polyline points={pts(hip,knee,heel)} stroke="#1b1213" strokeWidth="17"/>
      <polyline points={pts(hip,knee,heel)} stroke="#dcaa79" strokeWidth="11"/>
      <polyline points={pts(heel,toe)} stroke="#f1d488" strokeWidth="7"/>
      {clip.torsoCurve?<g data-clip-spine-curve>
        <path d={torso} stroke="#1b1213" strokeWidth="26"/><path d={torso} stroke="#c99f48" strokeWidth="20"/>
        <path d={torso} stroke="#f7d888" strokeWidth="3" opacity=".8"/>
      </g>:<>
        <polyline points={pts(torsoHip,torsoShoulder)} stroke="#1b1213" strokeWidth="26"/>
        <polyline points={pts(torsoHip,torsoShoulder)} stroke="#c99f48" strokeWidth="20"/>
        <polyline points={pts(torsoHip,torsoShoulder)} stroke="#f7d888" strokeWidth="3" opacity=".8"/>
      </>}
      <polyline points={pts(torsoShoulder,neck,head)} stroke="#b28562" strokeWidth="8"/>
      <polyline points={pts(shoulder,elbow,hand)} stroke="#1b1213" strokeWidth="13"/>
      <polyline points={pts(shoulder,elbow,hand)} stroke="#e1ae81" strokeWidth="7.5"/>
      {handTip&&<polyline points={pts(hand,handTip)} stroke="#f1d488" strokeWidth="6" data-clip-palm/>}
      <circle cx={knee[0]} cy={knee[1]} r="2.35" fill="#ffe1a3"/>
      <circle cx={elbow[0]} cy={elbow[1]} r="2.15" fill="#ffe1a3"/>
    </g>
    <circle cx={head[0]} cy={head[1]} r="11.5" fill="#e1ae81" stroke="#1b1213" strokeWidth="2"/>
    <path d={`M${head[0]-8} ${head[1]-5}q2 -8 12 -5`} fill="none" stroke="#604131" strokeWidth="3" strokeLinecap="round"/>
    <circle cx={face[0]} cy={face[1]} r="1.6" fill="#462c25"/>
    {clip.barbell==="side"&&<g transform={`translate(${hand[0]} ${hand[1]})`} data-clip-barbell>
      <circle r="9" fill="#605846" stroke="#ead7a4" strokeWidth="1.5"/><circle r="2" fill="#e9d8a8"/>
    </g>}
    {clip.barbell==="front"&&<g data-clip-barbell>
      <polyline points={pts(shift(leftGrip,-13,0),leftGrip,rightGrip,shift(rightGrip,13,0))} fill="none" stroke="#ead7a4" strokeWidth="3" />
      {[shift(leftGrip,-10,0),shift(rightGrip,10,0)].map(([x,y],i)=><rect key={i} x={x-2.5} y={y-10} width="5" height="20" rx="1" fill="#756342" stroke="#ead7a4" />)}
    </g>}
    {clip.cableBar&&<g fill="none" strokeLinecap="round" data-clip-cable-bar>
      <polyline points={pts([gripCenter[0],21],gripCenter)} stroke="#84969d" strokeWidth="2"/>
      <polyline points={pts(shift(leftGrip,-9,0),leftGrip,rightGrip,shift(rightGrip,9,0))} stroke="#ead7a4" strokeWidth="3"/>
    </g>}
    {clip.facing==="front"&&clip.prop==="dumbbell"&&farPose&&<g transform={`translate(${farHand[0]} ${farHand[1]}) rotate(${Math.atan2(farHand[1]-farPose[3][1],farHand[0]-farPose[3][0])*180/Math.PI})`} stroke="#fff0bc" strokeWidth="1.1">
      <path d="M0-10v20" stroke="#fff0bc" strokeWidth="3"/>
      <rect x="-4" y="-13" width="8" height="5" rx="1" fill="#66563c"/>
      <rect x="-4" y="8" width="8" height="5" rx="1" fill="#66563c"/>
    </g>}
    {clip.twoKettlebells&&clip.prop==="kettlebell"&&farPose&&<g transform={`translate(${farHand[0]} ${farHand[1]})`} stroke="#fff0bc" strokeWidth="1.1">
      <path d="M-4 5V2a4 4 0 0 1 8 0v3" fill="none" strokeWidth="2"/>
      <ellipse cy="9" rx="6" ry="5" fill="#66563c"/>
    </g>}
    {clip.prop&&<g transform={`translate(${hand[0]} ${hand[1]}) rotate(${clip.prop==="goblet"||clip.prop==="kettlebell"?0:clip.prop==="hammer"?gripAngle+90:gripAngle})`} stroke="#fff0bc" strokeWidth="1.1">
      {clip.prop==="kettlebell" ? <>
        <path d="M-4 5V2a4 4 0 0 1 8 0v3" fill="none" strokeWidth="2"/>
        <ellipse cy="9" rx="6" ry="5" fill="#66563c"/>
      </> : clip.prop!=="bottle" ? <>
        <path d="M0-10v20" stroke="#fff0bc" strokeWidth="3"/>
        <rect x="-4" y="-13" width="8" height="5" rx="1" fill="#66563c"/>
        <rect x="-4" y="8" width="8" height="5" rx="1" fill="#66563c"/>
      </> : <>
        <rect x="-4" y="-10" width="8" height="18" rx="2.6" fill="#476b65"/>
        <path d="M-2-10v-3h4v3" fill="#476b65"/>
      </>}
    </g>}
  </svg>;
}

const stageMoments = [0,.5,1];

export function ArenaTechniqueClip({ clip }: { clip:TechniqueClipData }) {
  const [open,setOpen]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [reduce,setReduce]=useState(true);
  const [position,setPosition]=useState(0);
  const positionRef=useRef(0);

  const updatePosition=(value:number)=>{
    positionRef.current=value;
    setPosition(value);
  };

  useEffect(()=>{
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>{
      setReduce(preference.matches);
      if (preference.matches) setPlaying(false);
    };
    sync();
    preference.addEventListener("change",sync);
    return ()=>preference.removeEventListener("change",sync);
  },[]);

  useEffect(()=>{
    if (!(open&&playing&&!reduce)) return;
    let id:number;
    const start=performance.now()-positionRef.current*TECHNIQUE_CLIP_MS;
    function frame(now:number) {
      const current=Math.min(1,Math.max(0,(now-start)/TECHNIQUE_CLIP_MS));
      updatePosition(current);
      if(current<1) id=requestAnimationFrame(frame);
      else setPlaying(false);
    }
    id=requestAnimationFrame(frame);
    return ()=>cancelAnimationFrame(id);
  },[open,playing,reduce]);

  const {pose,phase}=sampleTechniquePose(clip.poses,position,clip.betweenPoses);
  const farPose=clip.farPoses?sampleTechniquePose(clip.farPoses,position,clip.farBetweenPoses).pose:undefined;
  return <details className="mt-3 rounded-xl border border-accent/25 bg-black/20" data-bodyquest-technique-clip
    onToggle={event=>{
      const expanded=event.currentTarget.open;
      setOpen(expanded);
      if(!expanded) {
        setPlaying(false);
        updatePosition(0);
      }
    }}>
    <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center justify-between gap-1 px-2.5 py-2 font-semibold text-accent focus-visible:outline focus-visible:outline-accent">
      <span className="inline-flex items-center gap-1.5"><Play size={14} aria-hidden="true" /> Mini-Clip</span>
      <span className="text-[0.7rem] font-normal text-muted">5 Sek. · ohne Ton</span>
    </summary>
    {open&&<div className="space-y-2 border-t border-accent/15 px-2.5 pb-2.5" data-technique-playing={playing} data-technique-phase={phase}>
      <Figure clip={clip} pose={pose} farPose={farPose} position={position} />
      <div role="group" aria-label="Phasen des Mini-Clips" className="grid grid-cols-3 gap-1">
        {clip.labels.map((label,index)=><button type="button" key={label} aria-label={`Phase ${index+1}: ${label}`} aria-pressed={phase===index}
          className={`min-h-11 rounded-md border text-xs font-semibold focus-visible:outline focus-visible:outline-accent ${phase===index?"border-accent/70 bg-accent/15 text-accent":"border-white/15 text-muted hover:text-paper"}`}
          onClick={()=>{setPlaying(false);updatePosition(stageMoments[index]);}}>{index+1}</button>)}
      </div>
      <p className="min-h-[3.4rem] text-xs leading-relaxed text-muted"><strong className="text-paper">{clip.labels[phase]}:</strong> {clip.cues[phase]}</p>
      {!reduce&&<button type="button" className="btn-ghost min-h-11 w-full gap-1.5 text-xs" onClick={()=>{
        if(playing) setPlaying(false);
        else { if(position>=1) updatePosition(0);setPlaying(true); }
      }}>{playing?<><Pause size={14} aria-hidden="true" /> Pause</>:position>=1?<><RotateCcw size={14} aria-hidden="true" /> Noch einmal ansehen</>:<><Play size={14} aria-hidden="true" /> {position>0?"Fortsetzen":"Abspielen"}</>}</button>}
      {reduce&&<p className="text-[0.7rem] text-muted">Einzelbilder: Wähle eine Phase.</p>}
    </div>}
  </details>;
}
