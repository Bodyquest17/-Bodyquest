import Link from "next/link";
import { consentText } from "@/lib/newsletterFlow.mjs";
import { NewsletterForm } from "./NewsletterForm";

export const metadata={title:"BodyQuest Newsletter",robots:{index:false,follow:false},referrer:"no-referrer" as const};

export default function NewsletterPage(){
  return <main className="mx-auto max-w-lg px-4 py-10">
    <article className="card grid gap-3 p-5">
      <h1 className="font-display text-2xl">BodyQuest Newsletter</h1>
      <p className="text-sm text-muted">Geplant sind freiwillige Updates zu BodyQuest, Trainingstipps und gelegentlichen Aktionen.</p>
      <NewsletterForm consentText={consentText}/>
      <Link href="/" className="text-sm font-semibold text-accent underline underline-offset-4">Zurück zu BodyQuest</Link>
    </article>
  </main>;
}
