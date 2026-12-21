import type { Metadata } from "next";
import { BodyQuestHome } from "@/components/BodyQuestHome";

const title = "BodyQuest – Fitness-Quests, XP und Challenges";
const description = "Mach dein Training zur Mission: Erledige Fitness-Quests, sammle XP und verfolge deine Fortschritte mit BodyQuest.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "https://body-quest.de/" },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: "https://body-quest.de/",
    siteName: "BodyQuest",
    locale: "de_DE",
    type: "website",
  },
};

export default function Home() {
  return <BodyQuestHome />;
}
