import { notFound } from "next/navigation";
import { BodyQuestPostfach } from "@/components/BodyQuestPostfach";
import { postboxUiEnabled } from "@/lib/postboxRelease";

export default function NachrichtenPage() {
  if (!postboxUiEnabled) notFound();
  return <BodyQuestPostfach />;
}
