import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { asFood, FOOD_FIELDS, isFoodBarcode, type Food } from "@/lib/health-foods";

export const runtime = "nodejs";
const searchTimes: number[] = [];
const barcodeTimes: number[] = [];
const cache = new Map<string, { until: number; result: Promise<Food[]> }>();

async function requestProducts(q: string, barcode: boolean): Promise<Food[]> {
  const url = new URL(barcode ? "https://world.openfoodfacts.org/api/v2/product/" + q + ".json" : "https://de.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("fields", FOOD_FIELDS);
  if (!barcode) {
    url.searchParams.set("search_terms", q);
    url.searchParams.set("search_simple", "1");
    url.searchParams.set("action", "process");
    url.searchParams.set("json", "1");
    url.searchParams.set("page_size", "15");
  }
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
    headers: { Accept: "application/json", "User-Agent": process.env.BODYQUEST_OFF_USER_AGENT || "BodyQuest/1.0 (+https://github.com/Bodyquest17/-Bodyquest)" },
  });
  if (barcode && response.status === 404) return [];
  if (!response.ok) throw new Error("Open Food Facts nicht erreichbar");
  const data = await response.json();
  const products: unknown[] = barcode ? (data?.status === 1 ? [data.product] : []) : (Array.isArray(data?.products) ? data.products : []);
  return products.slice(0, 15).map(asFood).filter((food): food is Food => food !== null);
}

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") || "").normalize("NFKC").trim();
  if (q.length < 2 || q.length > 100 || !/^[\p{L}\p{M}\p{N}\s.,–&()+%'-]+$/u.test(q)) return NextResponse.json({ error: "Gib einen Produktnamen oder Barcode ein." }, { status: 400 });

  const token = request.headers.get("authorization")?.match(/^Bearer (\S{16,4096})$/i)?.[1];
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!token || !supabaseUrl || !supabaseKey) return NextResponse.json({ error: "Bitte melde dich erneut an." }, { status: 401 });
  try {
    const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return NextResponse.json({ error: "Bitte melde dich erneut an." }, { status: 401 });
  } catch { return NextResponse.json({ error: "Online-Suche derzeit nicht verfügbar." }, { status: 503 }); }

  const now = Date.now();
  const barcode = isFoodBarcode(q);
  const lookup = q.toLocaleLowerCase("de");
  let entry = cache.get(lookup);
  try {
    if (!entry || entry.until <= now) {
      const recent = barcode ? barcodeTimes : searchTimes;
      while (recent.length && recent[0] <= now - 60_000) recent.shift();
      if (recent.length >= (barcode ? 45 : 8)) return NextResponse.json({ error: "Die Produktsuche braucht eine kurze Pause." }, { status: 429 });
      recent.push(now);
      if (cache.size >= 128) {
        const first = cache.keys().next().value;
        if (first) cache.delete(first);
      }
      entry = { until: now + 15 * 60_000, result: requestProducts(q, barcode) };
      cache.set(lookup, entry);
    }
    return NextResponse.json({ products: await entry.result }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    cache.delete(lookup);
    return NextResponse.json({ error: "Online-Suche derzeit nicht verfügbar." }, { status: 503 });
  }
}
