import { useCallback, useEffect } from 'react';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Skeleton } from '../../components/Skeleton';
import { getMoodForGenres } from '../../config/visualEffects';
import { useAmbientMood } from '../../context/AmbientMoodContext';
import { useAsync } from '../../hooks/useAsync';
import {
  getRecommendations,
  getSeries,
  type Series,
  type SeriesRef,
} from '../../services/seriesService';
import { formatRating, getReleaseYear } from '../../utils/seriesFormat';
import { SeriesPoster } from './SeriesPoster';
import { SeriesRow } from './SeriesRow';
import { usePosterGlow } from './usePosterGlow';
import styles from './SeriesDetail.module.css';

interface SeriesDetailProps {
  seriesRef: SeriesRef;
  onSelect: (series: Series) => void;
  onClose: () => void;
}

/** Ficha de una serie y, debajo, las series parecidas que propone el modelo. */
export function SeriesDetail({
  seriesRef,
  onSelect,
  onClose,
}: SeriesDetailProps) {
  const loadDetail = useCallback(
    (signal: AbortSignal) => getSeries(seriesRef, signal),
    [seriesRef],
  );
  const loadSimilar = useCallback(
    (signal: AbortSignal) => getRecommendations(seriesRef, signal),
    [seriesRef],
  );
  const detail = useAsync(loadDetail);
  const similar = useAsync(loadSimilar);
  const activeSeries =
    detail.state.status === 'success' ? detail.state.data : null;
  const glowStyle = usePosterGlow(activeSeries);
  const { setMood } = useAmbientMood();

  useEffect(() => {
    if (!activeSeries) return;
    setMood(getMoodForGenres(activeSeries.genres));
    return () => setMood('default');
  }, [activeSeries, setMood]);

  return (
    <div className={styles.wrapper}>
      <article
        className={styles.card}
        style={glowStyle}
        aria-busy={detail.state.status === 'loading'}
      >
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Cerrar ficha"
        >
          ×
        </button>

        {detail.state.status === 'error' && (
          <ErrorMessage message={detail.state.message} onRetry={detail.retry} />
        )}

        {detail.state.status === 'loading' && (
          <div className={styles.layout}>
            <span className="visually-hidden" role="status">
              Cargando ficha…
            </span>
            <Skeleton className={styles.posterSkeleton} />
            <div className={styles.info}>
              <Skeleton className={styles.lineLarge} />
              <Skeleton className={styles.line} />
              <Skeleton className={styles.paragraph} />
            </div>
          </div>
        )}

        {detail.state.status === 'success' && (
          <div className={styles.layout}>
            <SeriesPoster
              title={detail.state.data.title}
              posterUrl={detail.state.data.posterUrl ?? undefined}
              alt={`Carátula de ${detail.state.data.title}`}
              className={styles.poster}
            />
            <div className={styles.info}>
              <h2 className={styles.title}>{detail.state.data.title}</h2>
              <p className={styles.meta}>
                <span>{getReleaseYear(detail.state.data.firstAirDate)}</span>
                {detail.state.data.rating !== null &&
                  detail.state.data.rating !== undefined && (
                    <span className={styles.rating}>
                      ★ {formatRating(detail.state.data.rating)}
                    </span>
                  )}
              </p>
              <ul className={styles.genres} aria-label="Géneros">
                {detail.state.data.genres.map((genre) => (
                  <li key={genre} className={styles.genre}>
                    {genre}
                  </li>
                ))}
              </ul>
              <p className={styles.synopsis}>
                {detail.state.data.synopsis ?? 'Sinopsis no disponible.'}
              </p>
            </div>
          </div>
        )}
      </article>

      <SeriesRow
        title="Series parecidas a esta"
        state={similar.state}
        onRetry={similar.retry}
        onSelect={onSelect}
        emptyMessage="Aún no tenemos series parecidas a esta."
      />
    </div>
  );
}
