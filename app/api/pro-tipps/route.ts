import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };

const routine = [
  ["Morgens", "Ein leichter Start", "Ich lasse das feste Frühstück meistens weg. Wenn ich morgens Hunger habe, esse ich etwas Eiweißreiches mit wenig Kohlenhydraten, zum Beispiel Eier oder Natur-Skyr. Oft trinke ich morgens einen IsoClear- oder Whey-Shake. Bei meinem Produkt nehme ich zwei Scoops. Das ist meine Menge, keine allgemeine Portionsangabe."],
  ["14–15 Uhr", "Erste Hauptmahlzeit", "Eiweiß und Kohlenhydrate kommen bei mir zusammen auf den Teller. Ein Beispiel: Hähnchen oder Tofu mit Reis und Gemüse."],
  ["19–20 Uhr", "Zweite Hauptmahlzeit", "Wieder Eiweiß plus Kohlenhydrate, zum Beispiel Fisch oder Linsen mit Kartoffeln und Gemüse."],
  ["Vor dem Schlafen", "Shake nach Wahl", "Wenn es für mich an dem Tag passt, trinke ich noch einen Shake nach Wahl."],
  ["Zwischendurch", "Mein Snack", "Wenn ich snacke, reicht mir meistens maximal eine Handvoll ungesalzener Nüsse."],
] as const;

export async function GET(request: Request) {
  const match = /^Bearer ([^\s,]+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match) return Response.json({ error: "unauthorized" }, { status: 401, headers });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: "unavailable" }, { status: 503, headers });
  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(5000) }) },
    });
    const { data, error } = await supabase.auth.getUser(match[1]);
    if (error || !data.user?.id || data.user.is_anonymous) {
      return Response.json({ error: "unauthorized" }, { status: 401, headers });
    }
    return Response.json({
      title: "Mimouns Geheimtipps",
      routine,
      supplements: ["Kreatin", "Whey oder IsoClear", "Omega‑3", "Multivitamin-Komplex", "Schwarzkümmelöl"],
      supplementNote: "Schwarzkümmelöl nehme ich persönlich zusätzlich. Das hier ist meine Auswahl, keine Einkaufsliste für dich.",
      quote: "„Du musst nicht jeden Tag perfekt sein. Triff heute eine Entscheidung, für die du dir morgen dankst.“",
    }, { headers });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
}
