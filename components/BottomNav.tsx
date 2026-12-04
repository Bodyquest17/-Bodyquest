"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memberNav } from "@/lib/nav";
import { ACCOUNT_COPY } from "@/lib/account-copy";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

const labels = {
  "/dashboard": "home", "/quests": "quests", "/challenges": "challenges",
  "/leaderboard": "ranking", "/health": "health", "/profil": "profile",
} as const satisfies Record<(typeof memberNav)[number]["href"], keyof (typeof ACCOUNT_COPY)["de"]>;

export function BottomNav() {
  const pathname = usePathname();
  const { language, direction } = useBodyQuestLocale();
  const copy = ACCOUNT_COPY[language];
  return (
    <nav
      data-bodyquest-member-nav lang={language} dir={direction} aria-label={copy.navigation}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-accent/20 bg-bg/95 backdrop-blur pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${memberNav.length}, minmax(0, 1fr))` }}>
        {memberNav.map(({ href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className="member-nav-link"
              >
                <Icon className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" aria-hidden />
                <span className="max-w-full truncate">{copy[labels[href]]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
