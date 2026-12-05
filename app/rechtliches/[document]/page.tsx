import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLegalPage, visibleLegalLinks } from "@/lib/bodyquestLegal.mjs";

type Props = { params: Promise<{ document: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return visibleLegalLinks().map(({id}) => ({document:id}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const page = findLegalPage((await params).document);
  return page ? {title:page.label} : {robots:{index:false,follow:false}};
}

export default async function LegalDocument({params}: Props) {
  const page = findLegalPage((await params).document);
  if (!page) notFound();

  return (
    <main className="mx-auto min-h-[65dvh] max-w-3xl px-4 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
      <Link href="/" className="inline-flex min-h-11 items-center rounded-md text-sm text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2">Zur BodyQuest-Startseite</Link>
      <h1 className="mt-4 font-display text-4xl font-bold">{page.label}</h1>
      <p className="mt-2 text-sm text-muted">Stand: <time dateTime={page.reviewedOn}>{page.reviewedOn.split("-").reverse().join(".")}</time></p>
      {page.sections.map(({heading,paragraphs}, index) => (
        <section key={index} className="mt-6 grid gap-2">
          <h2 className="font-display text-xl font-bold">{heading}</h2>
          {paragraphs.map((text, i) => <p key={i} className="whitespace-pre-line break-words leading-relaxed">{text}</p>)}
        </section>
      ))}
    </main>
  );
}
