"use client";
import Link from "next/link";
import { useLayoutEffect } from "react";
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
  useLayoutEffect(() => {
    // Next's document-level scroll cannot reset the member app's inner scroller.
    // Leave deep links alone so the browser/app can scroll to their named target.
    if (!window.location.hash) {
      const area = document.querySelector<HTMLElement>("[data-bodyquest-member-scroll]");
      if (area) area.scrollTop = 0;
    }
  },[pathname]);
  return (
    <nav
      data-bodyquest-member-nav lang={language} dir={direction} aria-label={copy.navigation}
      className="border-t border-accent/20 bg-bg pb-[env(safe-area-inset-bottom)]"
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
