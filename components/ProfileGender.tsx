"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { ONBOARDING_COPY } from "@/lib/onboarding-copy";
import type { HomeLanguage } from "@/lib/home-locale";

const metadataKey = "bodyquest_profile_gender";
const gender = (value: unknown) => value === "m" || value === "w" || value === "d" ? value : "";

const labels = {
  de: ["Geschlecht (optional)", "Die Angabe ist privat und ändert deine Kalorienberechnung nicht.", "Geschlecht speichern", "Gespeichert.", "Die Angabe konnte nicht geladen oder gespeichert werden. Bitte versuche es erneut.", "Erneut laden"],
  en: ["Gender (optional)", "This is private and does not change your calorie estimate.", "Save gender", "Saved.", "Could not load or save this setting. Please try again.", "Reload"],
  tr: ["Cinsiyet (isteğe bağlı)", "Bu bilgi gizlidir ve kalori hesabını değiştirmez.", "Cinsiyeti kaydet", "Kaydedildi.", "Bu bilgi yüklenemedi veya kaydedilemedi. Lütfen tekrar dene.", "Yeniden yükle"],
  ar: ["الجنس (اختياري)", "هذه المعلومة خاصة ولا تغيّر تقدير السعرات.", "حفظ الجنس", "تم الحفظ.", "تعذّر تحميل هذه المعلومة أو حفظها. يُرجى إعادة المحاولة.", "إعادة التحميل"],
  fr: ["Genre (facultatif)", "Cette information est privée et ne change pas ton estimation calorique.", "Enregistrer le genre", "Enregistré.", "Impossible de charger ou d’enregistrer ce réglage. Réessaie.", "Recharger"],
  es: ["Género (opcional)", "Este dato es privado y no cambia tu estimación de calorías.", "Guardar género", "Guardado.", "No se pudo cargar o guardar este dato. Vuelve a intentarlo.", "Recargar"],
  it: ["Genere (facoltativo)", "Questo dato è privato e non modifica la stima delle calorie.", "Salva genere", "Salvato.", "Impossibile caricare o salvare questo dato. Riprova.", "Ricarica"],
  pl: ["Płeć (opcjonalnie)", "Ta informacja jest prywatna i nie zmienia szacunku kalorii.", "Zapisz płeć", "Zapisano.", "Nie udało się wczytać lub zapisać ustawienia. Spróbuj ponownie.", "Wczytaj ponownie"],
  uk: ["Стать (необов’язково)", "Ці дані приватні й не змінюють розрахунок калорій.", "Зберегти стать", "Збережено.", "Не вдалося завантажити або зберегти дані. Спробуй ще раз.", "Завантажити повторно"],
  ru: ["Пол (необязательно)", "Эти данные приватны и не влияют на расчёт калорий.", "Сохранить пол", "Сохранено.", "Не удалось загрузить или сохранить данные. Попробуй ещё раз.", "Загрузить снова"],
} as const satisfies Record<HomeLanguage, readonly [string,string,string,string,string,string]>;

export function ProfileGender({ userId }: { userId: string }) {
  const { language, direction } = useBodyQuestLocale();
  const copy = ONBOARDING_COPY[language];
  const [label, hint, saveLabel, done, failed, retryLabel] = labels[language];
  const [value, setValue] = useState<ReturnType<typeof gender>>("");
  const [saved, setSaved] = useState<ReturnType<typeof gender> | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"saved" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setStatus(null);
    void (async () => {
      try {
        const { data, error } = await getSupabase().auth.getUser();
        if (error || data.user?.id !== userId) throw new Error("account");
        if (!current) return;
        const initial = gender(data.user.user_metadata?.[metadataKey]);
        setSaved(initial);
        setValue(initial);
      } catch {
        if (current) setStatus("error");
      }
    })();
    return () => { current = false; };
  }, [userId, attempt]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || saved === null || value === saved) return;
    setBusy(true);
    setStatus(null);
    try {
      const auth = getSupabase().auth;
      const current = await auth.getUser();
      if (current.error || current.data.user?.id !== userId) throw new Error("account");
      // A null metadata value removes the setting from the authenticated account.
      const result = await auth.updateUser({ data: { [metadataKey]: value || null } });
      if (result.error || result.data.user?.id !== userId || gender(result.data.user.user_metadata?.[metadataKey]) !== value) {
        throw new Error("save");
      }
      setSaved(value);
      setStatus("saved");
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={save} lang={language} dir={direction} className="grid gap-2" aria-busy={busy}>
    <label htmlFor="profile-gender" className="text-sm text-muted">{label}</label>
    <select id="profile-gender" className="field" aria-describedby="profile-gender-hint" value={value}
      disabled={busy || saved === null} onChange={(event) => { setValue(gender(event.currentTarget.value)); setStatus(null); }}>
      <option value="">{copy.unspecified}</option>
      <option value="w">{copy.female}</option>
      <option value="m">{copy.male}</option>
      <option value="d">{copy.diverse}</option>
    </select>
    <p id="profile-gender-hint" className="text-xs text-muted">{hint}</p>
    <button className="btn-ghost justify-self-start" type="submit" disabled={busy || saved === null || saved === value}>{saveLabel}</button>
    {status === "saved" && <p role="status" className="text-sm text-accent">{done}</p>}
    {status === "error" && <p role="alert" className="text-sm text-red-400">{failed}</p>}
    {status === "error" && saved === null && <button className="btn-ghost justify-self-start" type="button" onClick={() => setAttempt((n) => n + 1)}>{retryLabel}</button>}
  </form>;
}
