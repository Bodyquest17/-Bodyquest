import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { BODYQUEST_MISSION, BODYQUEST_MOTTO } from "@/lib/bodyquest-brand";
import "./globals.css";

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" });
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display" });

export const metadata: Metadata = {
  // Pages must opt in explicitly; member, admin and auth UI stay out of search.
  robots: { index: false, follow: false },
  title: { default: `BODY QUEST | ${BODYQUEST_MISSION}`, template: "%s · BODY QUEST" },
  description: `Tägliche Fitness-Quests, XP und Challenges. ${BODYQUEST_MOTTO}`,
  applicationName: "BODY QUEST",
  appleWebApp: { capable: true, title: "BODY QUEST", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-dvh bg-bg font-sans antialiased">{children}</body>
    </html>
  );
}
