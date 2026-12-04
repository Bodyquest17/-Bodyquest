# BodyQuest Health: optionaler Recherche-Entwurf

Der bestehende Health-Coach verarbeitet Freitext unverändert lokal. Nur im geöffneten vollständigen Coach von `/health#health-coach` kann eine separat eingeklappte Vorschau erscheinen. Mini-Coach, Lexikon und Ernährungstagebuch sind nicht verbunden. Die Recherche bleibt standardmäßig aus. Selbst mit gesetztem Schlüssel und beiden Flags antwortet Produktion immer mit 404.

## Nur für eine isolierte BodyQuest-Vorschau

- Ausschließlich das eigene BodyQuest-Vercel-Projekt mit einem Preview-Deployment und Testkonten verwenden. Der Server erwartet `VERCEL_ENV=preview` aus der Plattform und akzeptiert ein vorhandenes `VERCEL_TARGET_ENV` nur mit Wert `preview`. Die Plattformwerte nicht manuell in Produktion überschreiben.
- Preview-Flags `BODYQUEST_HEALTH_RESEARCH_PREVIEW=1` (Server) und `NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH=1` (Build/Client). Beide zusammen sind nötig; der Client prüft vor der Anzeige den Server.
- `BODYQUEST_HEALTH_OPENAI_KEY` ist ein privater, eigener Projektschlüssel. `BODYQUEST_HEALTH_OPENAI_MODEL` muss Responses API, `web_search`, Domain-Filter und erzwungene Toolwahl unterstützen. Nie in Git, Public-Variablen oder Browser hinterlegen. Nicht ohne Freigabe und separate Kostenobergrenze/Monitoring eintragen oder testen.
- Vorhandene BodyQuest-Variablen `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY` prüfen die Sitzung. Es gibt keine Datenbankänderung und keinen Zugriff auf Profil- oder Health-Tabellen.

Der Browser sendet erst nach Auswahl, Zustimmung und Klick eine feste Themen-ID plus `consent: true` ans eigene Backend. Der Sitzungstoken dient ausschließlich zur Prüfung bei BodyQuest-Supabase. OpenAI erhält nur die allgemeine, statische Frage und die feste Instruktion, nie Freitexte, Sitzungsdaten, Nutzer-IDs, Tagebuchwerte oder Profile. `store: false` wird angefordert; das ist keine Zusage über sonstige Aufbewahrung beim Anbieter. Kein Hintergrundlauf. Fehlende Schlüssel, Fehler, unbelegte Antworten oder nicht zugelassene Links führen zur lokalen Orientierung. Die App akzeptiert als Web-Quellen nur belegte HTTPS-URLs auf offiziellen Domains; diese Prüfung ersetzt keine inhaltliche medizinische Bewertung.

Die vier Themen werden pro Serverinstanz zusammengefasst und zeitlich gecacht, nicht pro Nutzer. Das ist keine globale Kostenobergrenze. Absicherung für einen wirklichen Preview-Test: isolierte Testkonten und eigenes Provider-Projekt mit Budget und Monitoring. Nach dem Test beide Flags entfernen. Eine spätere Veröffentlichung erfordert eine neue Freigabe und einen separaten Releasestand; diese Fassung kann in Produktion nicht recherchieren.

## Prüfung ohne externe KI

```sh
node --test tests/health-research.test.mjs
npm run build
```

Der Vertragstest ersetzt Sitzung und Provider vollständig durch Mocks. Beim manuellen Browsercheck gelten dieselben Grenzen: synthetische Testkonten und abgefangene Provider-Anfragen. Kein Schlüssel oder echtes Health-Profil nötig.

Schnittstelle: [OpenAI Responses Web Search](https://developers.openai.com/api/docs/guides/tools-web-search). Die eingebauten Orientierungsthemen verlinken [IQWiG zum Schlaf](https://www.gesundheitsinformation.de/was-tun-bei-schlafproblemen.html), [DGE-Empfehlungen](https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/) oder [WHO zu Bewegung](https://www.who.int/news-room/fact-sheets/detail/physical-activity).
