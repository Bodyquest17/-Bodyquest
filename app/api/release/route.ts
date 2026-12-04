import { bodyQuestReleaseInfo } from "@/lib/releaseInfo.mjs";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(bodyQuestReleaseInfo(process.env.VERCEL_ENV, process.env.VERCEL_GIT_COMMIT_SHA), {
    headers: { "Cache-Control": "no-store" },
  });
}
