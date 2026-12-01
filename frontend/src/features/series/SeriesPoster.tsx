import { MoonLogo } from '../../components/MoonLogo';
import styles from './SeriesPoster.module.css';

interface SeriesPosterProps {
  title: string;
  posterUrl?: string;
  /** Texto alternativo; vacío cuando el título ya se muestra junto al póster. */
  alt?: string;
  className?: string;
}

/** Carátula original o, si no existe, un marcador neutro (no se inventan imágenes). */
export function SeriesPoster({
  title,
  posterUrl,
  alt = '',
  className = '',
}: SeriesPosterProps) {
  if (posterUrl) {
    return (
      <img
        className={`${styles.poster} ${className}`}
        src={posterUrl}
        alt={alt}
        loading="lazy"
      />
    );
  }
  // <span> y no <div>: el póster va dentro del <button> de SeriesCard.
  return (
    <span
      className={`${styles.poster} ${styles.placeholder} ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      <MoonLogo className={styles.placeholderLogo} />
      <span className={styles.placeholderTitle} aria-hidden="true">
        {title}
      </span>
    </span>
  );
}
