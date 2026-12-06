"use client";

import { SocialProfileEditor } from "@/components/SocialProfile";
import { ProfileGender } from "@/components/ProfileGender";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, ChevronRight, LayoutGrid, Link2, LogOut, Shield, Target, TrendingUp, UserRound, Utensils } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import PremiumUnlock from "@/components/PremiumUnlock";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { profileNavigationCopy } from "@/lib/profile-navigation-copy";
import { GOALS, goalLabel, rankForLevel } from "@/lib/goals";

const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));
const MAX_BYTES = 5 * 1024 * 1024;

const areas = [
  { id: "profile-overview", icon: LayoutGrid },
  { id: "profile-preferences", icon: UserRound },
  { id: "profile-training", icon: Target },
  { id: "profile-nutrition", icon: Utensils },
  { id: "profile-social", icon: Link2 },
  { id: "profile-privacy", icon: Shield },
] as const;
type Area = (typeof areas)[number]["id"];
const defaultArea: Area = "profile-overview";

function areaFor(anchor: string): Area {
  if (anchor === "profile-gender") return "profile-preferences";
  if (anchor === "profile-goal" || anchor === "profile-weight" || anchor === "profile-photos") return "profile-training";
  if (anchor === "profile-notifications" || anchor === "profile-account") return "profile-privacy";
  if (anchor === "profile-premium" || anchor === "profile-avatar") return "profile-overview";
  return areas.find(({ id }) => id === anchor)?.id ?? defaultArea;
}

function AreaPanel({ active, area, children }: { active: Area; area: Area; children: ReactNode }) {
  // Hide entire inactive panels from view and the tab order without resetting their forms.
  return <div hidden={active !== area}><div className="grid gap-3 [&_[id]]:scroll-mt-32">{children}</div></div>;
}

export default function ProfilePage() {
  const { language, direction } = useBodyQuestLocale();
  const [profileTitle, profileSubtitle, navLabel, overview, about, training, nutrition, social, privacy, notifications] = profileNavigationCopy[language];
  const titles = {"profile-overview":overview,"profile-preferences":about,"profile-training":training,
    "profile-nutrition":nutrition,"profile-social":social,"profile-privacy":privacy};
  const localized = {lang:language,dir:direction};

  const router = useRouter();
  const { loading, user, profile, error, reload } = useProfile({ requireOnboarding: true });
  const [f, setF] = useState({ username: "", bio: "", age: "", height: "", level: "anfaenger", days: 3, diet: "", allergies: "", calories: "", protein: "" });
  const [isPublic, setIsPublic] = useState(false);
  const [ranking, setRanking] = useState(false);
  const [notif, setNotif] = useState({ daily_reminder: true, weekly_report: true });
  const [weight, setWeight] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newTarget, setNewTarget] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [selection, setSelection] = useState<{ area: Area; anchor: string }>(() => ({ area: defaultArea, anchor: "" }));
  const active = selection.area;
  const visibleProfileId = profile?.id;

  useEffect(() => {
    const sync = () => {
      const anchor = window.location.hash.slice(1);
      const area = areaFor(anchor);
      setSelection(current => current.anchor === anchor && current.area === area ? current : { area, anchor });
    };
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, []);

  useEffect(() => {
    if (!visibleProfileId || !selection.anchor) return;
    const target = document.getElementById(selection.anchor);
    if (!target || target.closest("[hidden]")) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }, [selection, visibleProfileId]); // Reloading the same profile should not move the reader.

  function chooseArea(event: MouseEvent<HTMLAnchorElement>, area: Area) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (window.location.hash !== `#${area}`) window.history.pushState(null, "", `#${area}`);
    setSelection({ area, anchor: area });
  }

  useEffect(() => {
    if (!profile) return;
    setF({
      username: profile.username ?? "", bio: profile.bio ?? "", age: profile.age?.toString() ?? "",
      height: profile.height_cm?.toString() ?? "", level: profile.fitness_level ?? "anfaenger",
      days: profile.days_per_week ?? 3, diet: profile.diet_type ?? "", allergies: profile.allergies ?? "",
      calories: profile.calorie_target?.toString() ?? "", protein: profile.protein_target_g?.toString() ?? "",
    });
    setIsPublic(profile.is_public); setRanking(profile.show_in_leaderboard);
    setNotif({ daily_reminder: profile.notifications?.daily_reminder ?? true, weekly_report: profile.notifications?.weekly_report ?? true });
    setNewGoal(profile.goal_primary ?? "");
    setNewTarget(profile.target_weight_kg?.toString() ?? "");
  }, [profile]);

  async function loadPhotos(uid: string) {
    const sb = getSupabase();
    const l = await sb.storage.from("progress-photos").list(uid, { limit: 12, sortBy: { column: "created_at", order: "desc" } });
    const names = (l.data ?? []).map((o) => `${uid}/${o.name}`);
    if (!names.length) { setPhotos([]); return; }
    const s = await sb.storage.from("progress-photos").createSignedUrls(names, 3600);
    setPhotos((s.data ?? []).map((x) => x.signedUrl).filter(Boolean) as string[]);
  }
  useEffect(() => { if (user && active === "profile-training") void loadPhotos(user.id); }, [user, active]);

  async function save() {
    if (!user) return;
    setBusy(true); setMsg("");
    const { error: e } = await getSupabase().from("profiles").update({
      username: f.username.trim() || null, bio: f.bio.trim() || null,
      age: num(f.age), height_cm: num(f.height), fitness_level: f.level, days_per_week: f.days,
      diet_type: f.diet || null, allergies: f.allergies.trim() || null,
      calorie_target: num(f.calories), protein_target_g: num(f.protein),
      is_public: isPublic, show_in_leaderboard: ranking, notifications: notif,
    }).eq("id", user.id);
    setBusy(false);
    setMsg(e ? `Fehler: ${e.message}` : "Gespeichert.");
    if (!e) await reload();
  }

  async function upload(file: File, bucket: "avatars" | "progress-photos") {
    if (!user) return;
    if (!file.type.startsWith("image/")) { setMsg("Bitte ein Bild auswählen."); return; }
    if (file.size > MAX_BYTES) { setMsg("Das Bild ist größer als 5 MB."); return; }
    setBusy(true); setMsg("");
    const sb = getSupabase();
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const up = await sb.storage.from(bucket).upload(path, file, { contentType: file.type });
    if (up.error) { setBusy(false); setMsg(`Fehler: ${up.error.message}`); return; }
    if (bucket === "avatars") {
      const url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      await sb.from("profiles").update({ avatar_url: url }).eq("id", user.id);
      await reload();
    } else {
      await loadPhotos(user.id);
    }
    setBusy(false); setMsg("Bild gespeichert.");
  }

  async function logWeight() {
    const w = num(weight);
    if (!w || w < 30 || w > 300) { setMsg("Bitte ein Gewicht zwischen 30 und 300 kg eingeben."); return; }
    setBusy(true); setMsg("");
    const { data, error: e } = await getSupabase().rpc("log_weight", { p_weight: w });
    setBusy(false);
    if (e) { setMsg(`Fehler: ${e.message}`); return; }
    setWeight(""); setMsg(data?.goal_reached ? "Gewicht gespeichert. Du hast dein Ziel erreicht! Schau aufs Dashboard." : "Gewicht gespeichert.");
    await reload();
  }

  async function changeGoal() {
    setBusy(true); setMsg("");
    const t = num(newTarget);
    const { error: e } = await getSupabase().rpc("change_goal", { p_goal: newGoal, p_target_weight: t });
    setBusy(false);
    setMsg(e ? `Fehler: ${e.message}` : "Ziel geändert. Deine Missionen passen sich an.");
    if (!e) await reload();
  }

  async function logout() { await getSupabase().auth.signOut(); router.replace("/login"); }

  if (loading) return <p className="text-muted">Wird geladen...</p>;
  if (error) return <p role="alert" className="text-red-400">{error}</p>;
  if (!profile) return null;

  const toggle = (on: boolean, set: (v: boolean) => void, label: string, hint?: string) => (
    <label className="flex items-center justify-between gap-4 py-2">
      <span>{label}{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
      <input type="checkbox" className="h-6 w-6 accent-[#B7F34B]" checked={on} onChange={(e) => set(e.target.checked)} />
    </label>
  );

  const notice = (area: Area) => active === area && msg && <p role="status" className="text-sm text-muted">{msg}</p>;

  return (
    <div className="grid gap-4">
      <div {...localized}><PageHeader title={profileTitle} subtitle={profileSubtitle} /></div>

      <nav {...localized} aria-label={navLabel} className="sticky top-0 z-10 rounded-2xl border border-accent/25 bg-bg p-1.5 shadow-lg shadow-black/30">
        <ul className="grid grid-cols-3 gap-1">
          {areas.map(({ id, icon: Icon }) => (
            <li key={id} className="min-w-0">
              <a href={`#${id}`} onClick={event => chooseArea(event, id)} aria-current={active === id ? "location" : undefined}
                className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1 text-center text-xs font-semibold leading-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${active === id ? "border-accent/60 bg-accent/10 text-accent" : "border-transparent text-paper hover:bg-white/5"}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="[overflow-wrap:anywhere]">{titles[id]}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <AreaPanel active={active} area="profile-overview">
        <h2 {...localized} id="profile-overview" tabIndex={-1} className="scroll-mt-32 font-display text-2xl font-semibold">{overview}</h2>
        <BodyQuestLanguageSelector className="card justify-between gap-3 p-3" />
        <section id="profile-avatar" tabIndex={-1} className="card scroll-mt-32 flex items-center gap-4">
          <label className="relative h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-full bg-bg" aria-label="Profilbild ändern">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {profile.avatar_url ? <img src={profile.avatar_url} alt="Profilbild" className="h-full w-full object-cover" />
              : <Camera className="absolute inset-0 m-auto h-8 w-8 text-muted" aria-hidden />}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "avatars")} />
          </label>
          <div>
            <p className="break-all font-display text-2xl font-bold">{profile.username ?? "Athlet"}</p>
            <p className="text-sm text-muted">Level {profile.level} · {rankForLevel(profile.level)} · {profile.total_xp} XP</p>
            <p className="text-sm text-muted">Ziel: {goalLabel(profile.goal_primary)}</p>
          </div>
        </section>
        {notice("profile-overview")}

        <Link href="/fortschritt" className="card flex items-center gap-3 transition-colors hover:border-accent/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" aria-label="Meinen Fortschritt öffnen">
          <span className="rounded-xl bg-accent/10 p-3 text-accent"><TrendingUp className="h-6 w-6" aria-hidden /></span>
          <span className="min-w-0 flex-1"><span className="block font-display text-lg font-bold">Mein Fortschritt</span><span className="block text-sm text-muted">XP, Level und deine Entwicklung ansehen</span></span>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden />
        </Link>

        <section id="profile-premium" tabIndex={-1} className="card scroll-mt-32 grid gap-2">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-display text-xl font-bold">BodyQuest Premium</h2><p className="text-sm text-muted">Level 1–5 kostenlos · ab Level 6 Premium</p></div>
            <button type="button" className="btn-primary" onClick={() => setPremiumOpen(true)}>{profile.level >= 5 ? "Premium öffnen" : "Premium ansehen"}</button>
          </div>
          {profile.level >= 5 && <p className="text-sm text-amber-300">Hier kannst du deinen Premium-Status prüfen oder einen vorhandenen Code einlösen.</p>}
        </section>
      </AreaPanel>

      <AreaPanel active={active} area="profile-preferences">
        <section id="profile-preferences" tabIndex={-1} className="card scroll-mt-32 grid gap-3" aria-labelledby="profile-preferences-heading">
          <h2 {...localized} id="profile-preferences-heading" className="font-display text-2xl font-semibold">{about}</h2>
          <label className="grid gap-1 text-sm text-muted">Benutzername<input className="field" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></label>
          <label className="grid gap-1 text-sm text-muted">Beschreibung<textarea className="field min-h-24 py-3" maxLength={300} value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm text-muted">Alter<input className="field" inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} /></label>
            <label className="grid gap-1 text-sm text-muted">Größe (cm)<input className="field" inputMode="numeric" value={f.height} onChange={(e) => setF({ ...f, height: e.target.value })} /></label>
          </div>
          {user && <ProfileGender key={user.id} userId={user.id} />}
          <label className="grid gap-1 text-sm text-muted">Trainingsniveau
            <select className="field" value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>
              <option value="anfaenger">Anfänger</option><option value="fortgeschritten">Fortgeschritten</option><option value="profi">Profi</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">Trainingstage pro Woche: {f.days}
            <input type="range" min={1} max={7} value={f.days} onChange={(e) => setF({ ...f, days: Number(e.target.value) })} /></label>
        </section>

        <button type="button" className="btn-primary" disabled={busy} onClick={save}>Änderungen speichern</button>
        {notice("profile-preferences")}
      </AreaPanel>

      <AreaPanel active={active} area="profile-training">
        <h2 {...localized} id="profile-training" tabIndex={-1} className="scroll-mt-32 font-display text-2xl font-semibold">{training}</h2>
        <section id="profile-weight" tabIndex={-1} className="card scroll-mt-32 grid gap-3">
          <h3 className="font-display text-xl font-semibold">Gewicht</h3>
          <p className="text-sm text-muted">Aktuell: {profile.weight_kg ?? "–"} kg · Wunsch: {profile.target_weight_kg ?? "–"} kg</p>
          <div className="flex gap-3">
            <input className="field" inputMode="decimal" placeholder="Neues Gewicht (kg)" value={weight} onChange={(e) => setWeight(e.target.value)} aria-label="Neues Gewicht in Kilogramm" />
            <button className="btn-ghost" disabled={busy} onClick={logWeight}>Eintragen</button>
          </div>
        </section>

        <section id="profile-goal" tabIndex={-1} className="card scroll-mt-32 grid gap-3" aria-labelledby="profile-goal-heading">
          <h3 id="profile-goal-heading" className="font-display text-xl font-semibold">Ziel ändern</h3>
          <select className="field" value={newGoal} onChange={(e) => setNewGoal(e.target.value)} aria-label="Hauptziel">
            {GOALS.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}
          </select>
          <input className="field" inputMode="decimal" placeholder="Wunschgewicht (kg, optional)" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} aria-label="Wunschgewicht" />
          <button className="btn-ghost" disabled={busy || !newGoal} onClick={changeGoal}>Ziel übernehmen</button>
        </section>

        <section id="profile-photos" tabIndex={-1} className="card scroll-mt-32 grid gap-3">
          <h3 className="font-display text-xl font-semibold">Fortschrittsbilder (privat)</h3>
          <label className="btn-ghost cursor-pointer">
            <Camera className="h-5 w-5" aria-hidden /> Bild hinzufügen
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0], "progress-photos")} />
          </label>
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map((u) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={u} src={u} alt="Fortschrittsbild" className="aspect-square rounded-lg object-cover" />)}
            </div>
          )}
        </section>
        {notice("profile-training")}
      </AreaPanel>

      <AreaPanel active={active} area="profile-nutrition">
        <section id="profile-nutrition" tabIndex={-1} className="card scroll-mt-32 grid gap-3" aria-labelledby="profile-nutrition-heading">
          <h2 {...localized} id="profile-nutrition-heading" className="font-display text-2xl font-semibold">{nutrition}</h2>
          <label className="grid gap-1 text-sm text-muted">Ernährungsweise
            <select className="field" value={f.diet} onChange={(e) => setF({ ...f, diet: e.target.value })}>
              <option value="">Keine Angabe</option><option value="alles">Alles</option><option value="vegetarisch">Vegetarisch</option>
              <option value="vegan">Vegan</option><option value="pescetarisch">Pescetarisch</option><option value="low_carb">Low Carb</option>
            </select></label>
          <label className="grid gap-1 text-sm text-muted">Allergien<input className="field" value={f.allergies} onChange={(e) => setF({ ...f, allergies: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm text-muted">Kalorienziel<input className="field" inputMode="numeric" value={f.calories} onChange={(e) => setF({ ...f, calories: e.target.value })} /></label>
            <label className="grid gap-1 text-sm text-muted">Protein (g)<input className="field" inputMode="numeric" value={f.protein} onChange={(e) => setF({ ...f, protein: e.target.value })} /></label>
          </div>
        </section>

        <button type="button" className="btn-primary" disabled={busy} onClick={save}>Änderungen speichern</button>
        {notice("profile-nutrition")}
      </AreaPanel>

      <AreaPanel active={active} area="profile-social">
        <SocialProfileEditor key={profile.id} title={social} titleLocale={localized} userId={profile.id} profileShared={profile.is_public && profile.show_in_leaderboard} />
      </AreaPanel>

      <AreaPanel active={active} area="profile-privacy">
        <section id="profile-privacy" tabIndex={-1} className="card scroll-mt-32" aria-labelledby="profile-privacy-heading">
          <h2 {...localized} id="profile-privacy-heading" className="font-display text-2xl font-semibold">{notifications}</h2>
          {toggle(isPublic, setIsPublic, "Profil öffentlich", "Name, Bild, Beschreibung und Level. Freigegebene Social-Media-Links sehen nur angemeldete Mitglieder über die Rangliste. Körperdaten bleiben privat.")}
          {toggle(ranking, setRanking, "In der Rangliste erscheinen")}
          <div id="profile-notifications" tabIndex={-1} className="mt-4 scroll-mt-32 border-t border-white/10 pt-3">
            <h3 className="font-semibold">Benachrichtigungen</h3>
            {toggle(notif.daily_reminder, (v) => setNotif({ ...notif, daily_reminder: v }), "Tägliche Erinnerung")}
            {toggle(notif.weekly_report, (v) => setNotif({ ...notif, weekly_report: v }), "Wochenbericht")}
          </div>
        </section>

        <button type="button" className="btn-primary" disabled={busy} onClick={save}>Änderungen speichern</button>
        {notice("profile-privacy")}
        <button id="profile-account" className="btn-ghost scroll-mt-32" onClick={logout}><LogOut className="h-5 w-5" aria-hidden /> Abmelden</button>
      </AreaPanel>

      {premiumOpen && <div className="fixed inset-0 z-[70] grid justify-items-center overflow-y-auto bg-black/80 p-4" role="dialog" aria-modal="true" aria-label="Premium freischalten" onClick={() => setPremiumOpen(false)}>
        <div className="my-auto w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
          <div className="mb-2 flex justify-end"><button type="button" className="btn-ghost" onClick={() => { setPremiumOpen(false); void reload(); }}>Schließen ×</button></div>
          <PremiumUnlock />
        </div>
      </div>}

    </div>
  );
}
