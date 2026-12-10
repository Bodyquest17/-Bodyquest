"use client";
import Link from "next/link";
import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { memberSections, memberSection, memberSectionCopy } from "@/lib/member-sections";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export function BottomNav() {
  const pathname = usePathname();
  const { language, direction } = useBodyQuestLocale();
  const copy = memberSectionCopy(language);
  const activeSection = memberSection(pathname);
  useLayoutEffect(() => {
    const area = document.querySelector<HTMLElement>("[data-bodyquest-member-scroll]");
    if (!area) return;
    let observer: MutationObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function cleanup() {
      observer?.disconnect();
      if (timer !== undefined) clearTimeout(timer);
    }
    function syncHash() {
      cleanup();
      const raw = window.location.hash.slice(1);
      if (!raw) return;
      let id: string;
      try { id = decodeURIComponent(raw); } catch { return; }
      function scrollToAnchor() {
        const target = document.getElementById(id);
        if (!target || !area?.contains(target) || !target.getClientRects().length) return false;
        target.scrollIntoView({ block: "start" });
        return true;
      }
      if (!scrollToAnchor()) {
        // Many member sections mount after the profile loads or become visible on hash change.
        observer = new MutationObserver(() => { if (scrollToAnchor()) cleanup(); });
        observer.observe(area!, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
        timer = setTimeout(cleanup, 3000);
      }
    }
    // Next's document-level scroll cannot reset the member app's inner scroller.
    if (!window.location.hash) area.scrollTop = 0;
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      cleanup();
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  },[pathname]);
  return (
    <nav
      data-bodyquest-member-nav lang={language} dir={direction} aria-label={copy.navigation}
      className="member-nav-dock"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 gap-0.5 sm:gap-1">
        {memberSections.map(({ href, key, icon: Icon }) => {
          const active = activeSection?.href === href;
          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={active ? (pathname === href ? "page" : "location") : undefined}
                className="member-nav-link"
              >
                <span aria-hidden="true" className="member-nav-icon"><Icon className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" /></span>
                <span className="max-w-full leading-tight [overflow-wrap:anywhere]">{copy[key]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
