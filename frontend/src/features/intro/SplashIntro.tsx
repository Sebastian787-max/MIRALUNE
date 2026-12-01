import { useEffect, useState, type CSSProperties } from 'react';
import { MoonLogo } from '../../components/MoonLogo';
import { INTRO_EFFECTS } from '../../config/visualEffects';
import { prefersReducedMotion } from '../../utils/motion';
import styles from './SplashIntro.module.css';

interface SplashIntroProps {
  onFinish: () => void;
}

/* Línea de tiempo (s). Debe coincidir con los animation-delay de SplashIntro.module.css. */
const INTRO_MS = 9400;
const REDUCED_INTRO_MS = 1800;
const EXIT_MS = 700;

const WELCOME_TEXT = 'BIENVENIDO A';
const WELCOME_START_S = 6.2;
const WELCOME_STEP_S = 0.05;
const BRAND_START_S = 7;
const BRAND_STEP_S = 0.08;

interface LettersProps {
  text: string;
  startS: number;
  stepS: number;
  className?: string;
  /** Desplaza el índice para que un segundo tramo continúe la secuencia. */
  offset?: number;
}

/** Letras que aparecen una a una. La frase completa se lee en un texto oculto aparte. */
function Letters({
  text,
  startS,
  stepS,
  className = '',
  offset = 0,
}: LettersProps) {
  return [...text].map((char, index) => (
    <span
      key={index}
      className={`${styles.letter} ${className}`}
      style={
        {
          animationDelay: `${startS + (offset + index) * stepS}s`,
          '--i': index,
        } as CSSProperties
      }
    >
      {char === ' ' ? ' ' : char}
    </span>
  ));
}

/**
 * Intro animada (~10 s): la luna vuela como una nave, rebota, el play se abre
 * con un destello y aparece el título letra por letra sobre el cielo compartido.
 */
export function SplashIntro({ onFinish }: SplashIntroProps) {
  const [isReducedMotion, setIsReducedMotion] = useState(prefersReducedMotion);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!preference) return;
    const handlePreferenceChange = (event: MediaQueryListEvent) =>
      setIsReducedMotion(event.matches);
    preference.addEventListener('change', handlePreferenceChange);
    return () =>
      preference.removeEventListener('change', handlePreferenceChange);
  }, []);

  useEffect(() => {
    const timer = setTimeout(
      () => setIsLeaving(true),
      isReducedMotion ? REDUCED_INTRO_MS : INTRO_MS,
    );
    return () => clearTimeout(timer);
  }, [isReducedMotion]);

  useEffect(() => {
    if (!isLeaving) return;
    const timer = setTimeout(onFinish, EXIT_MS);
    return () => clearTimeout(timer);
  }, [isLeaving, onFinish]);

  const className = [
    styles.intro,
    isReducedMotion ? styles.reduced : '',
    isLeaving ? styles.leaving : '',
  ].join(' ');
  const introStyle = {
    '--charge-duration': `${INTRO_EFFECTS.chargeDurationMs}ms`,
    '--charge-start': `${
      INTRO_EFFECTS.starReleaseAtMs - INTRO_EFFECTS.chargeDurationMs
    }ms`,
    '--release-at': `${INTRO_EFFECTS.starReleaseAtMs}ms`,
  } as CSSProperties;

  return (
    <section
      className={className}
      style={introStyle}
      data-intro-active={isLeaving ? 'false' : 'true'}
      aria-label="Bienvenida a MiraLune"
    >
      <div className={styles.stage} aria-hidden="true">
        <div className={styles.dock}>
          <div className={styles.flight}>
            <div className={styles.ship}>
              <div className={styles.stretch} data-intro-moon>
                <MoonLogo className={styles.moon} playClassName={styles.play} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.text}>
        <p className="visually-hidden">
          Bienvenido a MiraLune. Recomendaciones inteligentes de series.
        </p>
        <p className={styles.welcome} aria-hidden="true">
          <Letters
            text={WELCOME_TEXT}
            startS={WELCOME_START_S}
            stepS={WELCOME_STEP_S}
          />
        </p>
        <p className={styles.brand} aria-hidden="true">
          <Letters text="Mira" startS={BRAND_START_S} stepS={BRAND_STEP_S} />
          <Letters
            text="Lune"
            startS={BRAND_START_S}
            stepS={BRAND_STEP_S}
            offset={4}
            className={styles.lune}
          />
        </p>
        <p className={styles.subtitle} aria-hidden="true">
          Recomendaciones inteligentes de series
        </p>
      </div>

      <button
        type="button"
        className={styles.skip}
        onClick={() => setIsLeaving(true)}
      >
        Saltar
      </button>
    </section>
  );
}
