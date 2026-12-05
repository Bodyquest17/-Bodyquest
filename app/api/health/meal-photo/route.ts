import { createClient } from "@supabase/supabase-js";
import { createHealthMealPhotoGateway } from "@/lib/healthMealPhotoServer.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const gateway = createHealthMealPhotoGateway({
  env: () => process.env,
  authenticate: async token => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anonKey) return null;
    const supabase = createClient(url,anonKey,{
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: (input,init) => fetch(input,{ ...init,redirect:"error",signal:AbortSignal.timeout(5_000) }) },
    });
    const { data,error } = await supabase.auth.getUser(token);
    return error ? null : data.user?.id ?? null;
  },
  providerFetch: (input,init) => fetch(input,init),
});

export function GET() { return gateway.GET(); }
export function POST(request: Request) { return gateway.POST(request); }
