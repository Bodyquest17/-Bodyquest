import {
  Home,
  Swords,
  Trophy,
  Medal,
  TrendingUp,
  HeartPulse,
  User,
  LayoutDashboard,
  Flag,
  Users,
  BarChart3,
  Settings,
  CreditCard,
  KeyRound,
  Mail,
} from "lucide-react";

import { postboxUiEnabled } from "./postboxRelease";

export const memberNav = [
  { href: "/dashboard", label: "Start", icon: Home },
  { href: "/quests", label: "Quests", icon: Swords },
  { href: "/challenges", label: "Challenges", icon: Trophy },
  { href: "/leaderboard", label: "Rangliste", icon: Medal },
  { href: "/health", label: "Health", icon: HeartPulse },
  { href: "/profil", label: "Profil", icon: User },
] as const;

export const adminNav = [
  { href: "/admin", label: "Übersicht", icon: LayoutDashboard },
  ...(postboxUiEnabled ? [{ href: "/admin/nachrichten", label: "Nachrichten", icon: Mail }] as const : []),
  { href: "/admin/quests", label: "Quests", icon: Swords },
  { href: "/admin/challenges", label: "Challenges", icon: Flag },
  { href: "/admin/mitglieder", label: "Mitglieder", icon: Users },
  { href: "/admin/statistiken", label: "Statistiken", icon: BarChart3 },
  { href: "/admin/einstellungen", label: "Einstellungen", icon: Settings },
  { href: "/admin/codes", label: "Freischaltcodes", icon: KeyRound },
  { href: "/admin/mitgliedschaften", label: "Mitgliedschaften", icon: CreditCard },
] as const;
