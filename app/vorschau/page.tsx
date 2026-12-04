import type { Metadata } from "next";
import { BodyQuestTour } from "@/components/BodyQuestTour";

export const metadata: Metadata = {
  title: "BodyQuest ausprobieren",
  description: "Interaktive Vorschau des BodyQuest-Missionssystems mit Beispieldaten.",
  robots: { index: false, follow: false },
};

export default function BodyQuestPreviewPage() {
  return <BodyQuestTour />;
}
