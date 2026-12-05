export const consentText: string;
export const consentVersion: string;
type Pending={email:string;source:string;consentVersion:string;requestedAt:number;expiresAt:number;confirmationDigest:string;withdrawalDigest:string};
type Store={
  reservePending(input:Pending):Promise<boolean>;
  claimConfirmation(input:{digest:string;confirmedAt:number}):Promise<boolean>;
  removeByDigest(input:{digest:string}):Promise<void>;
};
type Sender=(input:{to:string;confirmUrl:string;unsubscribeUrl:string})=>Promise<void>;
export function createNewsletterFlow(input:{enabled?:boolean;unsubscribeEnabled?:boolean;origin:string;store?:Partial<Store>;sendConfirmation?:Sender;now?:()=>number}):{
  enabled:boolean;unsubscribeEnabled:boolean;run(body:unknown,context?:{source?:string}):Promise<{status:number;result:string}>;
};
export function createNewsletterPost(input:{flow:ReturnType<typeof createNewsletterFlow>;origin:string;getSource?:(request:Request)=>Promise<string>|string}):(request:Request)=>Promise<Response>;
