export const HEALTH_TOPICS = {
  sleep: {
    title: "Schlaf",
    prompt: "Allgemeine, praktisch umsetzbare Schlafroutine für gesunde Erwachsene, ohne Diagnose oder Behandlung",
    fallback: "Probiere eine feste Aufstehzeit und plane abends einen ruhigen Übergang ein. Notiere für ein paar Tage, wann du schläfst und wann du dich erholt fühlst. Anhaltende Probleme kannst du ärztlich besprechen.",
    source: "https://www.gesundheitsinformation.de/was-tun-bei-schlafproblemen.html",
  },
  recovery: {
    title: "Training & Erholung",
    prompt: "Allgemeine Erholung nach Sport für gesunde Erwachsene, ohne Trainingsfreigabe nach Beschwerden",
    fallback: "Plane nach einer anstrengenden Einheit bewusst eine leichte Einheit oder einen Ruhetag ein. Steigere nicht gleichzeitig Dauer und Intensität. Bei Schmerzen oder Krankheit geht Abklärung vor Training.",
    source: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  },
  nutrition: {
    title: "Ernährung & Alltag",
    prompt: "Allgemeine vollwertige Ernährung und praktische Mahlzeitenplanung für gesunde Erwachsene; keine Diäten, Kalorienziele oder Supplementdosierung",
    fallback: "Plan für den nächsten Einkauf zwei einfache Mahlzeiten ein, zu denen du Gemüse oder Obst und eine passende Proteinquelle kombinierst. Für Packungsprodukte hilft dir die Produktsuche mit den Angaben pro 100 g.",
    source: "https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/",
  },
  hydration: {
    title: "Trinken",
    prompt: "Allgemeine alkoholfreie Getränkewahl und Trinkroutine für gesunde Erwachsene; keine individuellen Trinkmengen oder Behandlung",
    fallback: "Stell dir Wasser griffbereit hin und trink regelmäßig im Verlauf des Tages. Bei ärztlich vorgegebenen Trinkmengen gelten deine individuellen Vorgaben.",
    source: "https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/",
  },
} as const;

export type HealthTopic = keyof typeof HEALTH_TOPICS;
export const HEALTH_SOURCE_DOMAINS = ["dge.de", "gesundheitsinformation.de", "gesund.bund.de", "who.int", "bzfe.de"];
export type HealthCitation = { url: string; title: string };
export type HealthCoachAnswer = { mode: "web" | "guide"; answer: string; sources: HealthCitation[] };

export function isHealthTopic(topic: unknown): topic is HealthTopic {
  return typeof topic === "string" && Object.prototype.hasOwnProperty.call(HEALTH_TOPICS, topic);
}

export function healthGuide(topic: HealthTopic): HealthCoachAnswer {
  const item = HEALTH_TOPICS[topic];
  return { mode: "guide", answer: item.fallback, sources: [{ url: item.source, title: item.title + " · weiterführende Information" }] };
}

export function readGroundedAnswer(payload: unknown): HealthCoachAnswer | null {
  const result = payload as { status?: unknown; output?: {type?: string; content?: {type?: string; text?: string; annotations?: { type?: string; title?: string; url?: string; end_index?: number }[] }[]}[] } | null;
  if (result?.status !== "completed" || !Array.isArray(result.output) || !result.output.some(x => x.type === "web_search_call")) return null;
  const sources: HealthCitation[] = [];
  const paragraphs: string[] = [];
  for (const message of result.output) {
    if (message.type !== "message" || !Array.isArray(message.content)) continue;
    for (const block of message.content) {
      if (block.type !== "output_text" || typeof block.text !== "string" || block.text.length > 2000) continue;
      const text = block.text;
      const markers: { at: number; n: number }[] = [];
      for (const annotation of block.annotations ?? []) {
        if (annotation.type !== "url_citation" || typeof annotation.url !== "string" || !Number.isInteger(annotation.end_index)) continue;
        const at = annotation.end_index as number;
        if (at < 1 || at > text.length) continue;
        let url: URL;
        try { url = new URL(annotation.url); } catch { continue; }
        if (url.protocol !== "https:" || url.username || url.password || url.port || !HEALTH_SOURCE_DOMAINS.some(host => url.hostname === host || url.hostname.endsWith("." + host))) continue;
        let index = sources.findIndex(source => source.url === url.href);
        if (index < 0) {
          if (sources.length >= 5) continue;
          index = sources.push({ url: url.href, title: annotation.title?.slice(0, 100) || url.hostname }) - 1;
        }
        markers.push({ at, n: index + 1 });
      }
      if (!markers.length) return null;
      let withCitations = text.replace(/〔([0-9])〕/g, " [$1] ");
      // Insert markers only when offsets still refer to the unmodified text.
      if (withCitations === text) {
        for (const marker of markers.filter((m, i, all) => all.findIndex(x => x.n === m.n && x.at === m.at) === i).sort((a, b) => b.at - a.at)) {
          withCitations = withCitations.slice(0, marker.at) + " 〔" + marker.n + "〕" + withCitations.slice(marker.at);
        }
      } else return null;
      paragraphs.push(withCitations);
    }
  }
  if (!paragraphs.length || !sources.length) return null;
  return { mode: "web", answer: paragraphs.join("\n\n"), sources };
}
