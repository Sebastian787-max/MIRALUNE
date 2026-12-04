import { useId, type ReactNode } from 'react';
import { Carousel } from '../../components/Carousel';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Skeleton } from '../../components/Skeleton';
import type { AsyncState } from '../../hooks/useAsync';
import type { Recommendation, Series } from '../../services/seriesService';
import { uniqueSeries } from '../../services/recommendationUtils';
import { SeriesCard } from './SeriesCard';
import styles from './SeriesRow.module.css';

interface SeriesRowProps {
  title: string;
  state: AsyncState<Series[] | Recommendation[]>;
  onRetry: () => void;
  onSelect: (series: Series) => void;
  /** Controles bajo el título, p. ej. los chips de género. */
  toolbar?: ReactNode;
  subtitle?: string;
  emptyMessage?: string;
}

const SKELETON_COUNT = 6;

const toItem = (item: Series | Recommendation) =>
  'series' in item ? item : { series: item, reason: undefined };

/** Sección con título y carrusel de series, con estados de carga, error y vacío. */
export function SeriesRow({
  title,
  state,
  onRetry,
  onSelect,
  toolbar,
  subtitle,
  emptyMessage = 'No hay series para mostrar por ahora.',
}: SeriesRowProps) {
  const headingId = useId();

  let content: ReactNode;
  if (state.status === 'error') {
    content = <ErrorMessage message={state.message} onRetry={onRetry} />;
  } else if (state.status === 'success' && state.data.length === 0) {
    content = <p className={styles.empty}>{emptyMessage}</p>;
  } else if (state.status === 'success') {
    const items = uniqueSeries(
      state.data.map(toItem).map(({ series, reason }) => ({
        ...series,
        reason,
      })),
    );
    content = (
      <Carousel label={title}>
        {items.map((series) => (
          <SeriesCard
            key={`${series.source}-${series.id}`}
            series={series}
            reason={series.reason}
            onSelect={onSelect}
          />
        ))}
      </Carousel>
    );
  } else {
    content = (
      <div className={styles.loading}>
        <span className="visually-hidden" role="status">
          Cargando {title}…
        </span>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <div key={index} className={styles.skeletonCard}>
            <Skeleton className={styles.skeletonPoster} />
            <Skeleton className={styles.skeletonLine} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section className={styles.row} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {title}
      </h2>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {toolbar}
      {content}
    </section>
  );
}
