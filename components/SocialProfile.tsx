"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Link2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { LEADERBOARD_COPY } from "@/lib/leaderboard-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { socialLinkPreviewCopy, socialProfileCopy } from "@/lib/social-profile-copy";
import { SOCIAL, socialEditorField, socialHandle, socialKeys, socialUrl, type SocialHandles, type SocialPreference, type SocialPlatform } from "@/lib/socialProfiles.mjs";

type Fields = Record<SocialPlatform, { input: string; share: boolean }>;
const empty = (): Fields => ({
  instagram: socialEditorField(),
  tiktok: socialEditorField(),
  linkedin: socialEditorField(),
});

export function SocialProfileEditor({ userId, profileShared, title = "Social Media", titleLocale }: { userId: string; profileShared: boolean; title?: string; titleLocale?: { lang:string; dir:"ltr"|"rtl" } }) {
  const { language, direction } = useBodyQuestLocale();
  const [privacy, hidden, readError, retry, saved, validation, writeError, visibility, savingLabel, saveLabel, loading] = socialProfileCopy[language];
  const [checkLink,privateOutcome,sharedOutcome]=socialLinkPreviewCopy[language];
  const [fields, setFields] = useState(empty);
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<"read"|"write"|{platform:SocialPlatform}|null>(null);
  const [notice, setNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    setError(null);
    void (async () => {
      try {
        const { data, error: failure } = await getSupabase().from("bq_profile_social_links")
          .select("instagram,tiktok,linkedin,share_instagram,share_tiktok,share_linkedin").eq("user_id", userId).maybeSingle();
        if (!active) return;
        if (failure) throw failure;
        const row = data as SocialPreference | null;
        const next = empty();
        for (const key of socialKeys) next[key] = socialEditorField(row?.[key],row?.[`share_${key}`]);
        setFields(next);
        setLoaded(true);
      } catch {
        if (active) setError("read");
      }
    })();
    return () => { active = false; };
  }, [userId, attempt]);

  useEffect(()=>{
    if(error&&typeof error==="object")document.getElementById(`social-${error.platform}`)?.focus();
  },[error]);

  function update(key: SocialPlatform, field: Fields[SocialPlatform]) {
    setError(null);
    setNotice(false);
    setFields(current => ({ ...current, [key]: field }));
  }

  async function save() {
    if (!loaded || saving) return;
    const row: SocialPreference = {
      instagram: null, tiktok: null, linkedin: null,
      share_instagram: false, share_tiktok: false, share_linkedin: false,
    };
    setError(null);
    setNotice(false);
    for (const key of socialKeys) {
      const value = socialHandle(key, fields[key].input);
      if (value === null) {
        setError({platform:key});
        return;
      }
      row[key] = value || null;
      row[`share_${key}`] = Boolean(value && fields[key].share);
    }
    setSaving(true);
    try {
      const sb = getSupabase();
      const write = socialKeys.every(key => row[key] === null)
        ? await sb.from("bq_profile_social_links").delete().eq("user_id",userId)
        : await sb.from("bq_profile_social_links").upsert({ user_id: userId, ...row }, { onConflict:"user_id" });
      if (write.error) throw write.error;
      const next = empty();
      for (const key of socialKeys) next[key] = socialEditorField(row[key],row[`share_${key}`]);
      setFields(next);
      setNotice(true);
    } catch {
      setError("write");
    } finally { setSaving(false); }
  }

  return <section lang={language} dir={direction} id="profile-social" tabIndex={-1} className="card scroll-m-4 space-y-3" aria-labelledby="profile-social-heading">
    <h2 {...titleLocale} id="profile-social-heading" className="flex items-center gap-2 text-xl font-semibold"><Link2 size={20} aria-hidden="true" className="text-accent" /> {title}</h2>
    <p className="text-sm text-muted">{privacy}</p>
    {!profileShared && <p className="text-xs text-accent">{hidden}</p>}
    {error && <p id="social-editor-error" role="alert" className="text-sm text-red-400">{error==="read" ? readError : error==="write" ? writeError : validation.replace("{name}",SOCIAL[error.platform].label)}</p>}
    {!loaded && error && <button type="button" className="btn-ghost min-h-11" onClick={() => setAttempt(current => current + 1)}>{retry}</button>}
    {notice && <p role="status" className="text-sm text-accent">{saved}</p>}
    {loaded ? <form onSubmit={event => { event.preventDefault(); void save(); }} className="space-y-3">
      <fieldset disabled={saving} className="space-y-3">
        {socialKeys.map(key => {
          const href=socialUrl(key,socialHandle(key,fields[key].input));
          const invalid=Boolean(error&&typeof error==="object"&&error.platform===key);
          const outcome=profileShared&&fields[key].share?sharedOutcome:privateOutcome;
          return <div key={key} className="space-y-1">
          <label htmlFor={`social-${key}`} className="block text-sm font-semibold">{SOCIAL[key].label}</label>
          <input id={`social-${key}`} dir="ltr" className="field" placeholder={SOCIAL[key].example} value={fields[key].input}
            autoCapitalize="none" autoComplete="off" spellCheck={false} maxLength={240}
            aria-invalid={invalid||undefined} aria-describedby={invalid?"social-editor-error":undefined}
            onChange={event => update(key,{ ...fields[key], input:event.target.value })} />
          <label className="flex items-center gap-2 py-2 text-sm text-muted">
            <input type="checkbox" checked={fields[key].share}
              onChange={event => update(key,{ ...fields[key], share:event.target.checked })} />
            {visibility.replace("{name}",SOCIAL[key].label)}
          </label>
          {href&&<div data-bodyquest-social-link-preview={key} className="grid gap-1 rounded-lg border border-accent/20 p-2 text-xs text-muted">
            <p>{outcome}</p>
            <a href={href} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex min-h-11 w-fit items-center gap-1 text-accent underline underline-offset-2 [overflow-wrap:anywhere]">
              {checkLink.replace("{name}",SOCIAL[key].label)}<ExternalLink size={14} className="shrink-0" aria-hidden="true"/>
            </a>
          </div>}
        </div>;})}
        <button type="submit" className="btn-primary w-full">{saving ? savingLabel : saveLabel}</button>
      </fieldset>
    </form> : !error && <p role="status" className="text-sm text-muted">{loading}</p>}
  </section>;
}

export function AthleteSocialLinks({ athleteId }: { athleteId: string }) {
  const {language}=useBodyQuestLocale();
  const [shared, setShared] = useState<{ id:string; row:SocialHandles } | null>(null);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const sb = getSupabase();
        const { data: auth } = await sb.auth.getSession();
        if (!active || !auth.session) return;
        const { data, error } = await sb.rpc("bq_get_athlete_social_links",{p_member:athleteId}).maybeSingle();
        if (active && !error && data) setShared({ id:athleteId, row:data as SocialHandles });
      } catch { /* Optional display stays hidden when its lookup fails. */ }
    })();
    return () => { active = false; };
  }, [athleteId]);
  if (shared?.id !== athleteId) return null;
  const links = socialKeys.flatMap(key => {
    const href = socialUrl(key,shared.row[key]);
    return href ? [{key,href}] : [];
  });
  if (!links.length) return null;
  return <section aria-label={LEADERBOARD_COPY[language][23]} className="space-y-2 border-t border-accent/20 pt-3">
    <h2 className="text-sm font-semibold">{LEADERBOARD_COPY[language][23]}</h2>
    <div className="flex flex-wrap gap-2">
      {links.map(({key,href}) => <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow ugc" className="btn-ghost px-3 text-sm">{SOCIAL[key].label}<ExternalLink size={14} aria-hidden="true" /></a>)}
    </div>
  </section>;
}
