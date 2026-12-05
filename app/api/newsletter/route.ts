import { createNewsletterFlow, createNewsletterPost } from "@/lib/newsletterFlow.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// No production store, sender or verified source adapter is connected.
// The core accepts these only by explicit injection. Setting a flag alone
// cannot activate enrollment or send a confirmation.
const flow=createNewsletterFlow({enabled:false,origin:""});

export function GET(){
  return Response.json({enabled:flow.enabled},{headers:{"Cache-Control":"no-store"}});
}

// The request handler returns before reading a body while disconnected.
export const POST=createNewsletterPost({flow,origin:""});
