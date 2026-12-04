export type ClipPoint = [number,number];
export type ClipPose = [ClipPoint,ClipPoint,ClipPoint,ClipPoint,ClipPoint,ClipPoint,ClipPoint,ClipPoint];
export type TechniqueClipData = {
  title:string;
  scene:"seatStand"|"floor"|"frontWall"|"mat"|"rail"|"rearWall"|"seatKnee";
  poses:[ClipPose,ClipPose,ClipPose];
  labels:[string,string,string];
  cues:[string,string,string];
  facing:"right"|"up";
  prop:"dumbbell"|"bottle"|null;
  supportPose:ClipPose|null;
};
export const techniqueClips: Readonly<Record<string,TechniqueClipData>>;
export const TECHNIQUE_CLIP_MS:number;
export function getTechniqueClip(slug:string):TechniqueClipData|null;
export function clipProgress(progress:number):{from:number;to:number;amount:number;phase:number};
export function sampleTechniquePose(poses:[ClipPose,ClipPose,ClipPose],progress:number):{phase:number;pose:ClipPose};
