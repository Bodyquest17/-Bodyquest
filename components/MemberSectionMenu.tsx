"use client";

import { Activity, Bell, BookOpen, CalendarDays, ChevronDown, ChevronRight, Clock3, Droplets, Footprints, Globe2, ListChecks, Medal, Moon, Shield, Sparkles, Target, Trophy, UserCircle, Utensils, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { memberSection, memberSectionCopy } from "@/lib/member-sections";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

const sectionIcons: Record<string,LucideIcon> = {
  inbox:Bell, progress:Activity, daily:ListChecks, week:CalendarDays, history:Clock3, workouts:ListChecks,
  exercises:BookOpen, challenges:Trophy, ranking:Medal, food:Utensils, steps:Footprints, water:Droplets,
  sleep:Moon, knowledge:BookOpen, about:UserCircle, social:Globe2, privacy:Shield, goal:Target, premium:Sparkles,
};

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
  const SectionIcon = section.icon;

  function closeMenu(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (details.current) {
      // Retain a visible keyboard position if the destination does not move focus itself.
      if (event.detail === 0) details.current.querySelector("summary")?.focus({ preventScroll: true });
      details.current.open = false;
    }
  }

  return <details key={pathname} ref={details} onToggle={() => setHash(window.location.hash)} lang={language} dir={direction} data-bodyquest-section-menu
    className="group mb-4 rounded-2xl border border-accent/20 bg-surface">
    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 rounded-2xl px-2.5 py-1 text-sm font-semibold text-paper [&::-webkit-details-marker]:hidden">
      <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-accent/20 bg-accent/[.08] text-accent"><SectionIcon size={17} /></span>
      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{title}</span>
      <ChevronDown size={16} className="shrink-0 text-accent motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
    </summary>
    <nav aria-label={title} className="border-t border-accent/15 px-2 py-2">
      <ul className="grid gap-1 min-[360px]:grid-cols-2">
        {section.items.map(([label, href]) => {
          const [route, anchor] = href.split("#");
          const current = pathname === route && (anchor ? hash === `#${anchor}` : !hash);
          const ItemIcon = sectionIcons[label] ?? SectionIcon;
          const props = {
            onClick: closeMenu,
            "aria-current": current ? (anchor ? "location" : "page") as "location" | "page" : undefined,
            className: `flex min-h-11 min-w-0 items-center gap-2 rounded-xl border px-2.5 py-1 text-sm leading-tight [overflow-wrap:anywhere] ${current ? "border-accent/40 bg-raised font-semibold text-accent" : "border-transparent text-paper hover:bg-raised"}`,
          };
          const content = <><ItemIcon size={16} className="shrink-0 text-accent" aria-hidden="true" /><span className="min-w-0 flex-1">{copy[label]}</span><ChevronRight size={14} className="shrink-0 text-muted rtl:rotate-180" aria-hidden="true" /></>;
          return <li key={href} className="min-w-0">{route === pathname && anchor ?
            <a href={`#${anchor}`} {...props}>{content}</a> :
            <Link href={href} {...props}>{content}</Link>}</li>;
        })}
      </ul>
    </nav>
  </details>;
}
