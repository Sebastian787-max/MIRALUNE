import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Skeleton } from '../../components/Skeleton';
import { getMoodForGenres } from '../../config/visualEffects';
import { useAmbientMood } from '../../context/AmbientMoodContext';
import { useAsync } from '../../hooks/useAsync';
import {
  getRecommendations,
  getSeries,
  getWatchProviders,
  getWatchRegions,
  type Series,
  type SeriesRef,
} from '../../services/seriesService';
import { formatRating, getReleaseYear } from '../../utils/seriesFormat';
import { SeriesPoster } from './SeriesPoster';
import { SeriesRow } from './SeriesRow';
import { usePosterGlow } from './usePosterGlow';
import styles from './SeriesDetail.module.css';

function getBrowserRegion(): string | null {
  const region = navigator.language.split('-').pop()?.toUpperCase();
  return region && /^[A-Z]{2}$/.test(region) ? region : null;
}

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
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const availabilityHeadingId = useId();
  const regionSelectId = useId();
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
  const watchRegions = useAsync(getWatchRegions);
  const availableRegions = useMemo(
    () =>
      watchRegions.state.status === 'success'
        ? [...watchRegions.state.data].sort((a, b) =>
            a.name.localeCompare(b.name, 'es'),
          )
        : [],
    [watchRegions.state],
  );
  const preferredRegion = getBrowserRegion();
  const activeRegion =
    availableRegions.find(({ code }) => code === selectedRegion)?.code ??
    availableRegions.find(({ code }) => code === preferredRegion)?.code ??
    availableRegions[0]?.code ??
    null;
  const loadWatchProviders = useMemo(
    () =>
      activeRegion === null
        ? null
        : (signal: AbortSignal) =>
            getWatchProviders(seriesRef, activeRegion, signal),
    [activeRegion, seriesRef],
  );
  const watchProviders = useAsync(loadWatchProviders);
  const selectedRegionName = availableRegions.find(
    (region) => region.code === activeRegion,
  )?.name;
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
              <section
                className={styles.availability}
                aria-labelledby={availabilityHeadingId}
              >
                <h3
                  id={availabilityHeadingId}
                  className={styles.availabilityTitle}
                >
                  Dónde verla
                </h3>
                {watchRegions.state.status === 'loading' && (
                  <p className={styles.availabilityMessage} role="status">
                    Cargando países disponibles…
                  </p>
                )}
                {watchRegions.state.status === 'error' && (
                  <ErrorMessage
                    message={watchRegions.state.message}
                    onRetry={watchRegions.retry}
                  />
                )}
                {watchRegions.state.status === 'success' &&
                  availableRegions.length === 0 && (
                    <p className={styles.availabilityMessage}>
                      No hay países disponibles para consultar.
                    </p>
                  )}
                {watchRegions.state.status === 'success' &&
                  availableRegions.length > 0 && (
                    <>
                      <label
                        className={styles.regionSelector}
                        htmlFor={regionSelectId}
                      >
                        País
                        <select
                          id={regionSelectId}
                          value={activeRegion ?? ''}
                          onChange={(event) =>
                            setSelectedRegion(event.target.value || null)
                          }
                        >
                          {availableRegions.map((region) => (
                            <option key={region.code} value={region.code}>
                              {region.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      {watchProviders.state.status === 'loading' && (
                        <p className={styles.availabilityMessage} role="status">
                          Consultando plataformas…
                        </p>
                      )}
                      {watchProviders.state.status === 'error' && (
                        <ErrorMessage
                          message={watchProviders.state.message}
                          onRetry={watchProviders.retry}
                        />
                      )}
                      {watchProviders.state.status === 'success' &&
                        (watchProviders.state.data === null ? (
                          <p className={styles.availabilityMessage}>
                            La disponibilidad no se consulta en el modo
                            demostración.
                          </p>
                        ) : watchProviders.state.data.providers.length > 0 ? (
                          <>
                            <ul className={styles.providers}>
                              {watchProviders.state.data.providers.map(
                                (provider) => (
                                  <li
                                    key={provider.name}
                                    className={styles.provider}
                                  >
                                    {provider.logoUrl && (
                                      <img
                                        className={styles.providerLogo}
                                        src={provider.logoUrl}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        onError={(event) => {
                                          event.currentTarget.hidden = true;
                                        }}
                                      />
                                    )}
                                    <span>{provider.name}</span>
                                  </li>
                                ),
                              )}
                            </ul>
                            {watchProviders.state.data.link && (
                              <a
                                className={styles.providerLink}
                                href={watchProviders.state.data.link}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Ver opciones en TMDB
                              </a>
                            )}
                          </>
                        ) : (
                          <p className={styles.availabilityMessage}>
                            No encontramos plataformas de streaming
                            {selectedRegionName
                              ? ` en ${selectedRegionName}.`
                              : ' en este país.'}
                          </p>
                        ))}
                    </>
                  )}
              </section>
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
