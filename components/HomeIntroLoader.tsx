import { Logo } from "@/components/Logo";
import { BODYQUEST_MOTTO } from "@/lib/bodyquest-brand";
import { formatHomeProgress, HOME_COPY, homeDirection, introGreetingLanguage, type HomeLanguage } from "@/lib/home-locale";
import styles from "./home-intro.module.css";

export function HomeIntroLoader({ language, progress, fixed = false }: { language: HomeLanguage; progress: number; fixed?: boolean }) {
  const copy = HOME_COPY[language];
  const formattedProgress = formatHomeProgress(language, progress);
  const greetingLanguage = introGreetingLanguage(language, progress);
  const Title = fixed ? "h2" : "h1";

  return (
    <div data-bodyquest-intro lang={language} dir={homeDirection(language)}
      className={`${styles.screen} ${fixed ? "fixed inset-0 z-[100] overflow-y-auto" : "min-h-dvh"}`}>
      <div className={styles.frame}>
        <header className={styles.brand}>
          <bdi dir="ltr"><Logo size="lg" /></bdi>
        </header>
        <div className={styles.hero}>
          <div className={styles.emblem} aria-hidden="true">
            {/* The existing original brand mark is a local, lightweight SVG. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/icon.svg" width="192" height="192" alt="" />
          </div>
          <Title className={styles.title}>
            <span className="sr-only">{copy.welcome}</span>
            <span aria-hidden="true" className={styles.greetingAnimated} key={greetingLanguage}
              lang={greetingLanguage} dir={homeDirection(greetingLanguage)}>{HOME_COPY[greetingLanguage].welcome}</span>
            <span aria-hidden="true" className={styles.greetingStatic}>{copy.welcome}</span>
          </Title>
          <p className={styles.motto} lang="en" dir="ltr">{BODYQUEST_MOTTO}</p>
        </div>
        <footer className={styles.footer}
          role="progressbar" aria-label={copy.progress} aria-valuemin={0} aria-valuemax={100}
          aria-valuenow={progress} aria-valuetext={formattedProgress}>
          <div className={styles.readout} aria-hidden="true">
            <span className={styles.label}>{copy.loading}</span>
            <bdi className={styles.percent}>{formattedProgress}</bdi>
          </div>
          <div className={styles.rail} aria-hidden="true"><div className={styles.fill} style={{ width: `${progress}%` }} /></div>
        </footer>
      </div>
    </div>
  );
}
