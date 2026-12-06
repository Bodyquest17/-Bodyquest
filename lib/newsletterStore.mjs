// Server-only adapter contract: `rpc` must authenticate to the approved
// Supabase project as its private service role, never as a user or in the browser.
export function createNewsletterStore({rpc}){
  if(typeof rpc!=="function") throw new Error("Missing newsletter backend");
  async function call(name,args){
    const value=await rpc(name,args);
    if(!value||value.error) throw new Error("Newsletter backend unavailable");
    return value.data;
  }
  return {
    async reservePending({email,source,consentVersion,confirmationDigest,withdrawalDigest}){
      return await call("bq_reserve_newsletter_confirmation",{
        p_email:email,p_source:source,p_version:consentVersion,p_confirmation:confirmationDigest,p_withdrawal:withdrawalDigest,
      })===true;
    },
    async claimConfirmation({digest}){
      return await call("bq_confirm_newsletter",{p_digest:digest})===true;
    },
    async removeByDigest({digest}){
      await call("bq_withdraw_newsletter",{p_digest:digest});
    },
  };
}

/*
 * Only constructs one transactional double-opt-in confirmation sender.
 * A provider is not bundled or inferred. Later mail campaigns require a
 * separate system that checks active consent anew before each message.
 */
export function createNewsletterConfirmationSender({env,transport}){
  if(env?.BODYQUEST_NEWSLETTER_DELIVERY!=="1"||typeof transport!=="function") return undefined;
  return async ({to,confirmUrl,unsubscribeUrl})=>{
    await transport({
      to,
      subject:"BodyQuest Newsletter: Anmeldung bestätigen",
      text:"Du hast eine Anmeldung angefordert. Nur wenn du sie bestätigen möchtest, öffne folgenden Link und bestätige auf der Seite:\n"+confirmUrl+
      "\n\nDer Link läuft nach 24 Stunden ab. Wenn du nicht bestätigen möchtest, ignoriere diese E-Mail oder melde dich hier ab:\n"+unsubscribeUrl,
    });
  };
}
