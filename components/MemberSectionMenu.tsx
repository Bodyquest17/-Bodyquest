"use client";

import { ChevronDown, LayoutGrid } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { memberSection, memberSectionCopy } from "@/lib/member-sections";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export function MemberSectionMenu() {
  const pathname = usePathname();
  const section = memberSection(pathname);
  const { language, direction } = useBodyQuestLocale();
  const copy = memberSectionCopy(language);
  const details = useRef<HTMLDetailsElement>(null);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [pathname]);

  if (!section) return null;
  const title = copy[section.key] + " · " + copy.sections;

  function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (details.current) {
      // Retain a visible keyboard position if the destination does not move focus itself.
      if (event.detail === 0) details.current.querySelector("summary")?.focus({ preventScroll: true });
      details.current.open = false;
    }
  }

  return <details key={pathname} ref={details} onToggle={() => setHash(window.location.hash)} lang={language} dir={direction} data-bodyquest-section-menu
    className="group mb-4 rounded-xl border border-accent/20 bg-surface">
    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl px-3 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
      <LayoutGrid size={16} className="shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">{title}</span>
      <ChevronDown size={16} className="shrink-0 motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>
    <nav aria-label={title} className="border-t border-accent/15 px-2 py-2">
      <ul className="grid gap-1 min-[360px]:grid-cols-2">
        {section.items.map(([label, href]) => {
          const [route, anchor] = href.split("#");
          const current = pathname === route && (anchor ? hash === `#${anchor}` : !hash);
          const props = {
            onClick: closeMenu,
            "aria-current": current ? (anchor ? "location" : "page") as "location" | "page" : undefined,
            className: `flex min-h-11 items-center rounded-lg border px-2.5 py-1 text-sm leading-tight [overflow-wrap:anywhere] ${current ? "border-accent/40 bg-raised font-semibold text-accent" : "border-transparent text-paper hover:bg-raised"}`,
          };
          return <li key={href} className="min-w-0">{route === pathname && anchor ?
            <a href={`#${anchor}`} {...props}>{copy[label]}</a> :
            <Link href={href} {...props}>{copy[label]}</Link>}</li>;
        })}
      </ul>
    </nav>
  </details>;
}
