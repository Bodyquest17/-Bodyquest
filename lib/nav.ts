import {
  Swords,
  LayoutDashboard,
  Flag,
  Users,
  BarChart3,
  Settings,
  CreditCard,
  KeyRound,
} from "lucide-react";

export const adminNav = [
  { href: "/admin", label: "Übersicht", icon: LayoutDashboard },
  { href: "/admin/quests", label: "Quests", icon: Swords },
  { href: "/admin/challenges", label: "Challenges", icon: Flag },
  { href: "/admin/mitglieder", label: "Mitglieder", icon: Users },
  { href: "/admin/statistiken", label: "Statistiken", icon: BarChart3 },
  { href: "/admin/einstellungen", label: "Einstellungen", icon: Settings },
  { href: "/admin/codes", label: "Freischaltcodes", icon: KeyRound },
  { href: "/admin/mitgliedschaften", label: "Mitgliedschaften", icon: CreditCard },
] as const;
