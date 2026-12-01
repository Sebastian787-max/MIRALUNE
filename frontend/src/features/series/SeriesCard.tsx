import type { Series } from '../../services/seriesService';
import { formatRating, getReleaseYear } from '../../utils/seriesFormat';
import { SeriesPoster } from './SeriesPoster';
import styles from './SeriesCard.module.css';

interface SeriesCardProps {
  series: Series;
  /** Motivo de la recomendación, cuando la tarjeta viene del motor. */
  reason?: string;
  onSelect: (series: Series) => void;
}

const MAX_VISIBLE_GENRES = 2;

export function SeriesCard({ series, reason, onSelect }: SeriesCardProps) {
  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onSelect(series)}
    >
      <span className={styles.posterFrame}>
        <SeriesPoster
          title={series.title}
          posterUrl={series.posterUrl ?? undefined}
          className={styles.poster}
        />
        {series.rating !== null && series.rating !== undefined && (
          <span className={styles.rating}>
            <span aria-hidden="true">★ </span>
            <span className="visually-hidden">Valoración </span>
            {formatRating(series.rating)}
          </span>
        )}
      </span>
      <span className={styles.title}>{series.title}</span>
      <span className={styles.meta}>
        {getReleaseYear(series.firstAirDate)} ·{' '}
        {series.genres.slice(0, MAX_VISIBLE_GENRES).join(', ')}
      </span>
      {reason && <span className={styles.reason}>{reason}</span>}
    </button>
  );
}
