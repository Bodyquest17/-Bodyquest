import { notFound } from "next/navigation";
import { BodyQuestPostfach } from "@/components/BodyQuestPostfach";
import { postboxUiEnabled } from "@/lib/postboxRelease";

export default function AdminNachrichtenPage() {
  if (!postboxUiEnabled) notFound();
  return <BodyQuestPostfach admin />;
}
