"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Link2 } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { SOCIAL, socialEditorField, socialHandle, socialKeys, socialUrl, type SocialHandles, type SocialPreference, type SocialPlatform } from "@/lib/socialProfiles.mjs";

type Fields = Record<SocialPlatform, { input: string; share: boolean }>;
const empty = (): Fields => ({
  instagram: socialEditorField(),
  tiktok: socialEditorField(),
  linkedin: socialEditorField(),
});

export function SocialProfileEditor({ userId, profileShared, title = "Social Media", titleLocale }: { userId: string; profileShared: boolean; title?: string; titleLocale?: { lang:string; dir:"ltr"|"rtl" } }) {
  const [fields, setFields] = useState(empty);
  const [loaded, setLoaded] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoaded(false);
    setError("");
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
        if (active) setError("Social-Media-Links konnten nicht geladen werden. Es wurde nichts geändert.");
      }
    })();
    return () => { active = false; };
  }, [userId, attempt]);

  function update(key: SocialPlatform, field: Fields[SocialPlatform]) {
    setError("");
    setNotice("");
    setFields(current => ({ ...current, [key]: field }));
  }

  async function save() {
    if (!loaded || saving) return;
    const row: SocialPreference = {
      instagram: null, tiktok: null, linkedin: null,
      share_instagram: false, share_tiktok: false, share_linkedin: false,
    };
    setError("");
    setNotice("");
    for (const key of socialKeys) {
      const value = socialHandle(key, fields[key].input);
      if (value === null) {
        setError(`Bitte gib für ${SOCIAL[key].label} einen Profilnamen oder einen gültigen Profil-Link ein.`);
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
      setNotice("Social-Media-Einstellungen gespeichert.");
    } catch {
      setError("Änderungen konnten nicht gespeichert werden. Deine Eingaben sind noch da.");
    } finally { setSaving(false); }
  }

  return <section id="profile-social" tabIndex={-1} className="card scroll-m-4 space-y-3" aria-labelledby="profile-social-heading">
    <h2 {...titleLocale} id="profile-social-heading" className="flex items-center gap-2 text-xl font-semibold"><Link2 size={20} aria-hidden="true" className="text-accent" /> {title}</h2>
    <p className="text-sm text-muted">Neue Links sind zunächst privat. Setze pro Link den Haken und speichere, wenn angemeldete Mitglieder ihn in deinem sichtbaren Athletenprofil sehen dürfen. Entferne den Haken und speichere erneut, um die Freigabe zurückzunehmen.</p>
    {!profileShared && <p className="text-xs text-accent">Dein Profil ist aktuell nicht für die Rangliste freigegeben. Deine Links bleiben privat.</p>}
    {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    {!loaded && error && <button type="button" className="btn-ghost min-h-11" onClick={() => setAttempt(current => current + 1)}>Erneut laden</button>}
    {notice && <p role="status" className="text-sm text-accent">{notice}</p>}
    {loaded ? <form onSubmit={event => { event.preventDefault(); void save(); }} className="space-y-3">
      <fieldset disabled={saving} className="space-y-3">
        {socialKeys.map(key => <div key={key} className="space-y-1">
          <label htmlFor={`social-${key}`} className="block text-sm font-semibold">{SOCIAL[key].label}</label>
          <input id={`social-${key}`} className="field" placeholder={SOCIAL[key].example} value={fields[key].input}
            autoCapitalize="none" autoComplete="off" spellCheck={false} maxLength={240}
            onChange={event => update(key,{ ...fields[key], input:event.target.value })} />
          <label className="flex items-center gap-2 py-2 text-sm text-muted">
            <input type="checkbox" checked={fields[key].share}
              onChange={event => update(key,{ ...fields[key], share:event.target.checked })} />
            {SOCIAL[key].label} im Athletenprofil anzeigen
          </label>
        </div>)}
        <button type="submit" className="btn-primary w-full">{saving ? "Wird gespeichert …" : "Links und Sichtbarkeit speichern"}</button>
      </fieldset>
    </form> : !error && <p role="status" className="text-sm text-muted">Links werden geladen …</p>}
  </section>;
}

export function AthleteSocialLinks({ athleteId }: { athleteId: string }) {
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
  return <section aria-label="Freigegebene Social-Media-Links" className="space-y-2 border-t border-accent/20 pt-3">
    <h2 className="text-sm font-semibold">Social Media</h2>
    <div className="flex flex-wrap gap-2">
      {links.map(({key,href}) => <a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow ugc" className="btn-ghost px-3 text-sm">{SOCIAL[key].label}<ExternalLink size={14} aria-hidden="true" /></a>)}
    </div>
  </section>;
}
