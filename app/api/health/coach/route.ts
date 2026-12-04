import { createClient } from "@supabase/supabase-js";
import { createHealthResearchGateway } from "@/lib/healthResearchServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const research = createHealthResearchGateway({
  env: () => {
    // Read runtime configuration, not the client bundle's inlined build flag.
    const environment = process.env;
    return {
      VERCEL_ENV: environment.VERCEL_ENV,
      VERCEL_TARGET_ENV: environment.VERCEL_TARGET_ENV,
      BODYQUEST_HEALTH_RESEARCH_PREVIEW: environment.BODYQUEST_HEALTH_RESEARCH_PREVIEW,
      NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH: environment.NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH,
      BODYQUEST_HEALTH_OPENAI_KEY: environment.BODYQUEST_HEALTH_OPENAI_KEY,
      BODYQUEST_HEALTH_OPENAI_MODEL: environment.BODYQUEST_HEALTH_OPENAI_MODEL,
    };
  },
  authenticate: async token => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !anonKey) return false;
    const supabase = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input, init) => fetch(input, { ...init, redirect: "error", signal: AbortSignal.timeout(5_000) }) },
    });
    const { data, error } = await supabase.auth.getUser(token);
    return !error && Boolean(data.user);
  },
  providerFetch: (input, init) => fetch(input, init),
});

export function GET() { return research.GET(); }
export function POST(request: Request) { return research.POST(request); }
