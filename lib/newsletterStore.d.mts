type Rpc=(name:string,args:Record<string,string>)=>PromiseLike<{data:unknown;error?:unknown}>;
export function createNewsletterStore(input:{rpc:Rpc}):{
  reservePending(input:{email:string;source:string;consentVersion:string;confirmationDigest:string;withdrawalDigest:string}):Promise<boolean>;
  claimConfirmation(input:{digest:string}):Promise<boolean>;
  removeByDigest(input:{digest:string}):Promise<void>;
};
type Transport=(message:{to:string;subject:string;text:string})=>Promise<void>;
export function createNewsletterConfirmationSender(input:{env?:Record<string,string|undefined>;transport?:Transport}):((input:{to:string;confirmUrl:string;unsubscribeUrl:string})=>Promise<void>)|undefined;
