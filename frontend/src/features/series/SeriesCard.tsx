import {
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import type { Series } from '../../services/seriesService';
import { formatRating, getReleaseYear } from '../../utils/seriesFormat';
import { CARD_EFFECTS, getMoodForGenres } from '../../config/visualEffects';
import { useAmbientMood } from '../../context/AmbientMoodContext';
import { prefersReducedMotion } from '../../utils/motion';
import { SeriesPoster } from './SeriesPoster';
import { usePosterGlow } from './usePosterGlow';
import styles from './SeriesCard.module.css';

interface SeriesCardProps {
  series: Series;
  /** Motivo de la recomendación, cuando la tarjeta viene del motor. */
  reason?: string;
  className?: string;
  onSelect: (series: Series) => void;
}

const MAX_VISIBLE_GENRES = 2;
type CardStyle = CSSProperties & {
  '--card-perspective': string;
  '--card-hover-scale': number;
};

export function SeriesCard({
  series,
  reason,
  className = '',
  onSelect,
}: SeriesCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const didTouchDragRef = useRef(false);
  const positionRef = useRef({
    x: 50,
    y: 50,
    rx: 0,
    ry: 0,
    targetX: 50,
    targetY: 50,
    targetRx: 0,
    targetRy: 0,
  });
  const { setMood } = useAmbientMood();
  const mood = getMoodForGenres(series.genres);
  const glowStyle = usePosterGlow(series);
  const cardStyle: CardStyle = {
    ...glowStyle,
    '--card-perspective': `${CARD_EFFECTS.perspective}px`,
    '--card-hover-scale': CARD_EFFECTS.hoverScale,
  };

  useEffect(
    () => () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current);
      }
    },
    [],
  );

  const animateCard = () => {
    const card = cardRef.current;
    if (!card || prefersReducedMotion()) {
      animationFrameRef.current = null;
      return;
    }

    const current = positionRef.current;
    const smoothing = CARD_EFFECTS.pointerSmoothing;
    current.x += (current.targetX - current.x) * smoothing;
    current.y += (current.targetY - current.y) * smoothing;
    current.rx += (current.targetRx - current.rx) * smoothing;
    current.ry += (current.targetRy - current.ry) * smoothing;

    card.style.setProperty('--mx', `${current.x.toFixed(1)}%`);
    card.style.setProperty('--my', `${current.y.toFixed(1)}%`);
    card.style.setProperty('--rx', `${current.rx.toFixed(2)}deg`);
    card.style.setProperty('--ry', `${current.ry.toFixed(2)}deg`);

    if (
      Math.abs(current.targetRx - current.rx) > 0.05 ||
      Math.abs(current.targetRy - current.ry) > 0.05 ||
      Math.abs(current.targetX - current.x) > 0.1 ||
      Math.abs(current.targetY - current.y) > 0.1
    ) {
      animationFrameRef.current = window.requestAnimationFrame(animateCard);
    } else {
      animationFrameRef.current = null;
    }
  };

  const scheduleCardAnimation = () => {
    if (animationFrameRef.current === null) {
      animationFrameRef.current = window.requestAnimationFrame(animateCard);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'touch' && pointerStartRef.current) {
      didTouchDragRef.current =
        didTouchDragRef.current ||
        Math.hypot(
          event.clientX - pointerStartRef.current.x,
          event.clientY - pointerStartRef.current.y,
        ) > 8;
    }
    if (prefersReducedMotion()) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(1, (event.clientX - bounds.left) / bounds.width),
    );
    const y = Math.max(
      0,
      Math.min(1, (event.clientY - bounds.top) / bounds.height),
    );
    const current = positionRef.current;
    current.targetX = x * 100;
    current.targetY = y * 100;
    current.targetRx = (0.5 - y) * 2 * CARD_EFFECTS.maxTiltDegrees;
    current.targetRy = (x - 0.5) * 2 * CARD_EFFECTS.maxTiltDegrees;
    scheduleCardAnimation();
  };

  const resetCardTilt = () => {
    const current = positionRef.current;
    current.targetRx = 0;
    current.targetRy = 0;
    current.targetX = 50;
    current.targetY = 50;
    scheduleCardAnimation();
  };

  const activateMood = () => setMood(mood);
  const resetMood = () => setMood('default');

  return (
    <button
      ref={cardRef}
      type="button"
      className={`${styles.card} ${className}`}
      style={cardStyle}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') activateMood();
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={(event) => {
        pointerStartRef.current = {
          x: event.clientX,
          y: event.clientY,
        };
        didTouchDragRef.current = false;
        activateMood();
      }}
      onPointerLeave={(event) => {
        resetCardTilt();
        pointerStartRef.current = null;
        if (
          event.pointerType !== 'touch' &&
          document.activeElement !== event.currentTarget
        ) {
          resetMood();
        }
      }}
      onFocus={activateMood}
      onBlur={(event) => {
        if (!event.currentTarget.matches(':hover')) resetMood();
      }}
      onClick={() => {
        if (didTouchDragRef.current) {
          didTouchDragRef.current = false;
          return;
        }
        onSelect(series);
      }}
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
