import Link from "next/link";
import { visibleLegalLinks } from "@/lib/bodyquestLegal.mjs";

export function BodyQuestLegalFooter({ location = "public" }: { location?: "public" | "member" }) {
  const links = visibleLegalLinks();
  if (!links.length) return null;
  return (
    <footer
      data-bodyquest-legal-footer={location}
      lang="de" dir="ltr"
      className="mx-auto w-full max-w-5xl border-t border-accent/20 px-4 py-4 text-sm text-muted sm:px-8"
    >
      <nav aria-label="Rechtliches">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {links.map(({id,href,label}) => (
            <li key={id}><Link href={href} className="inline-flex min-h-11 items-center rounded-md underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">{label}</Link></li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
