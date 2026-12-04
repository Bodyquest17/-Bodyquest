import { Logo } from "@/components/Logo";
import { formatHomeProgress, HOME_COPY, homeDirection, type HomeLanguage } from "@/lib/home-locale";

export function HomeIntroLoader({ language, progress }: { language: HomeLanguage; progress: number }) {
  const copy = HOME_COPY[language];
  const formattedProgress = formatHomeProgress(language, progress);

  return (
    <main
      lang={language}
      dir={homeDirection(language)}
      className="flex min-h-dvh flex-col bg-bg px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-accent sm:px-12 lg:px-16"
    >
      <div><bdi dir="ltr"><Logo /></bdi></div>
      <h1 className="mt-8 max-w-4xl break-words font-display text-[clamp(2.75rem,10vw,9.5rem)] font-extrabold uppercase leading-[.9] sm:mt-12">
        {copy.welcome}
      </h1>
      <p role="status" className="sr-only">{copy.loading}</p>
      <div
        role="progressbar"
        aria-label={copy.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-valuetext={formattedProgress}
        className="mt-auto self-end pt-6 font-display text-[clamp(4.5rem,20vw,16rem)] font-extrabold leading-[.8] tabular-nums"
      >
        <bdi aria-hidden="true">{formattedProgress}</bdi>
      </div>
    </main>
  );
}
