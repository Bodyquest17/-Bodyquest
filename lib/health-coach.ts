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
    fallback: "Plane für den nächsten Einkauf zwei einfache Mahlzeiten ein, zu denen du Gemüse oder Obst und eine passende Proteinquelle kombinierst. Für Packungsprodukte hilft dir die Produktsuche mit den Angaben pro 100 g.",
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

const allowedHosts = new Set(HEALTH_SOURCE_DOMAINS.flatMap(domain => [domain, "www." + domain]));
const maxSources = 5, maxAnswerLength = 1800;

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

export function isHealthTopic(topic: unknown): topic is HealthTopic {
  return typeof topic === "string" && Object.hasOwn(HEALTH_TOPICS, topic);
}

export function healthGuide(topic: HealthTopic): HealthCoachAnswer {
  const item = HEALTH_TOPICS[topic];
  return { mode: "guide", answer: item.fallback, sources: [{ url: item.source, title: item.title + " · weiterführende Information" }] };
}

function readCitation(value: unknown): HealthCitation | null {
  const item = asRecord(value);
  if (!item || typeof item.url !== "string" || item.url.length > 1024 || !/^https:\/\//.test(item.url)) return null;
  let url: URL;
  try { url = new URL(item.url); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port || !allowedHosts.has(url.hostname)
      || !url.pathname.startsWith("/") || url.pathname.startsWith("//")) return null;
  // Limit navigation to the publisher's article; omit tracking parameters and text fragments.
  url.search = "";
  url.hash = "";
  const title = typeof item.title === "string" ? item.title.replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, 100) : "";
  return { url: url.href, title: title || url.hostname };
}

function boundedAnswer(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxAnswerLength
    && !/[\x00-\x09\x0b-\x1f\x7f]/.test(value);
}

export function readGroundedAnswer(payload: unknown): HealthCoachAnswer | null {
  const result = asRecord(payload);
  if (result?.status !== "completed" || !Array.isArray(result.output) || result.output.length > 20
      || !result.output.some(value => {
        const part = asRecord(value);
        return part?.type === "web_search_call" && part.status === "completed";
      })) return null;
  const sources: HealthCitation[] = [];
  const paragraphs: string[] = [];
  for (const rawMessage of result.output) {
    const message = asRecord(rawMessage);
    if (message?.type !== "message") continue;
    if (message.role !== "assistant" || message.status !== "completed" || !Array.isArray(message.content)
        || message.content.length === 0 || message.content.length > 4) return null;
    for (const rawBlock of message.content) {
      const block = asRecord(rawBlock);
      if (block?.type !== "output_text" || !boundedAnswer(block.text) || /[〔〕]/.test(block.text)
          || !Array.isArray(block.annotations) || block.annotations.length === 0 || block.annotations.length > 20) return null;
      const text = block.text;
      const markers = new Map<number, Set<number>>();
      for (const rawAnnotation of block.annotations) {
        const annotation = asRecord(rawAnnotation);
        if (!annotation || annotation.type !== "url_citation") return null;
        const {start_index: start, end_index: end} = annotation;
        if (typeof start !== "number" || typeof end !== "number" || !Number.isInteger(start)
            || !Number.isInteger(end) || start < 0 || end <= start || end > text.length) return null;
        const citation = readCitation(annotation);
        if (!citation) return null;
        let index = sources.findIndex(source => source.url === citation.url);
        if (index < 0) {
          if (sources.length >= maxSources) return null;
          index = sources.push(citation) - 1;
        }
        const references = markers.get(end) ?? new Set<number>();
        references.add(index + 1);
        markers.set(end, references);
      }
      let withCitations = text;
      for (const [at, references] of [...markers].sort(([a],[b]) => b - a)) {
        const markersText = [...references].map(n => " 〔" + n + "〕").join("");
        withCitations = withCitations.slice(0, at) + markersText + withCitations.slice(at);
      }
      paragraphs.push(withCitations);
    }
  }
  return readHealthCoachAnswer({ mode: "web", answer: paragraphs.join("\n\n"), sources });
}

export function readHealthCoachAnswer(value: unknown): HealthCoachAnswer | null {
  const result = asRecord(value);
  if (!result || (result.mode !== "web" && result.mode !== "guide") || !boundedAnswer(result.answer)
      || !Array.isArray(result.sources) || result.sources.length < 1 || result.sources.length > maxSources) return null;
  const sources: HealthCitation[] = [];
  for (const source of result.sources) {
    const citation = readCitation(source);
    if (!citation || sources.some(item => item.url === citation.url)) return null;
    sources.push(citation);
  }
  const matches = [...result.answer.matchAll(/〔([1-5])〕/g)].map(([, index]) => Number(index));
  if (result.mode === "web" && (matches.some(n => n > sources.length) || new Set(matches).size !== sources.length)) return null;
  if (result.mode === "guide" && matches.length > 0) return null;
  if (/[〔〕]/.test(result.answer.replace(/〔[1-5]〕/g, ""))) return null;
  return { mode: result.mode, answer: result.answer, sources };
}
