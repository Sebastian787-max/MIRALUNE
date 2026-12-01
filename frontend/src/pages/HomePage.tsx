import { useEffect, useMemo, useRef, useState } from 'react';
import { MoonLogo } from '../components/MoonLogo';
import { GenreChips } from '../features/series/GenreChips';
import { SeriesDetail } from '../features/series/SeriesDetail';
import { DeviceTiltControl } from '../features/series/DeviceTiltControl';
import { SeriesRow } from '../features/series/SeriesRow';
import { SeriesSearch } from '../features/series/SeriesSearch';
import { useAsync } from '../hooks/useAsync';
import {
  IS_MOCK_API,
  getGenres,
  getPopularSeries,
  getRecommendations,
  type Series,
  type SeriesRef,
} from '../services/seriesService';
import { prefersReducedMotion } from '../utils/motion';
import styles from './HomePage.module.css';

// Cargadores a nivel de módulo: identidad estable, así useAsync no repite la solicitud.
const loadForYou = (signal: AbortSignal) => getRecommendations(null, signal);
const loadPopular = (signal: AbortSignal) => getPopularSeries(null, signal);

export function HomePage() {
  const [selected, setSelected] = useState<SeriesRef | null>(null);
  const [chosenGenreId, setChosenGenreId] = useState<number | null>(null);
  const detailRef = useRef<HTMLElement>(null);

  const forYou = useAsync(loadForYou);
  const popular = useAsync(loadPopular);
  const genres = useAsync(getGenres);

  // Sin elección del usuario se muestra el primer género disponible.
  const genreId =
    chosenGenreId ??
    (genres.state.status === 'success'
      ? (genres.state.data[0]?.id ?? null)
      : null);
  const loadByGenre = useMemo(
    () =>
      genreId === null
        ? null
        : (signal: AbortSignal) => getPopularSeries(genreId, signal),
    [genreId],
  );
  const byGenre = useAsync(loadByGenre);

  let byGenreState = byGenre.state;
  if (genres.state.status !== 'success') byGenreState = genres.state;
  else if (byGenre.state.status === 'idle')
    byGenreState = { status: 'success', data: [] };

  const handleSelect = (series: Series) => {
    setSelected({ source: series.source, id: series.id });
  };

  // Lleva la vista y el foco a la ficha al elegir una serie (útil desde los carruseles).
  useEffect(() => {
    if (!selected) return;
    detailRef.current?.focus({ preventScroll: true });
    detailRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }, [selected]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <MoonLogo className={styles.logo} />
        <span className={styles.brand}>
          Mira<span className="text-gradient">Lune</span>
        </span>
      </header>

      <main className={styles.main}>
        <section className={styles.hero} aria-labelledby="home-title">
          <h1 id="home-title" className={styles.heroTitle}>
            Encuentra tu próxima <span className="text-gradient">serie</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Recomendaciones inteligentes de series
          </p>
          <div className={styles.heroActions}>
            <SeriesSearch onSelect={handleSelect} />
          </div>
          <DeviceTiltControl />
          {IS_MOCK_API && (
            <p className={styles.demoNotice} role="note">
              Modo demostración: las series son ficticias y los datos,
              simulados.
            </p>
          )}
        </section>

        {selected && (
          <section
            ref={detailRef}
            className={styles.detail}
            tabIndex={-1}
            aria-label="Ficha de la serie"
          >
            <SeriesDetail
              key={`${selected.source}-${selected.id}`}
              seriesRef={selected}
              onSelect={handleSelect}
              onClose={() => setSelected(null)}
            />
          </section>
        )}

        <SeriesRow
          title="Recomendadas para ti"
          state={forYou.state}
          onRetry={forYou.retry}
          onSelect={handleSelect}
        />
        <SeriesRow
          title="Populares"
          state={popular.state}
          onRetry={popular.retry}
          onSelect={handleSelect}
        />
        <SeriesRow
          title="Por género"
          state={byGenreState}
          onRetry={
            genres.state.status === 'error' ? genres.retry : byGenre.retry
          }
          onSelect={handleSelect}
          emptyMessage="No hay series de este género por ahora."
          toolbar={
            genres.state.status === 'success' && (
              <GenreChips
                genres={genres.state.data}
                selectedId={genreId}
                onChange={setChosenGenreId}
              />
            )
          }
        />
      </main>
    </div>
  );
}
