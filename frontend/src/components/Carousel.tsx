import { useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import styles from './Carousel.module.css';

interface CarouselProps {
  /** Nombre accesible de la lista, p. ej. «Populares». */
  label: string;
  /** Elementos `<li>`. */
  children: ReactNode;
}

/** Lista horizontal desplazable con botones de avance para ratón y teclado. */
export function Carousel({ label, children }: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    track?.scrollBy?.({
      left: direction * track.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <div className={styles.carousel}>
      <button
        type="button"
        className={`${styles.arrow} ${styles.previous}`}
        onClick={() => scroll(-1)}
        aria-label={`Desplazar ${label} hacia atrás`}
      >
        ‹
      </button>
      <ul ref={trackRef} className={styles.track} aria-label={label}>
        {children}
      </ul>
      <button
        type="button"
        className={`${styles.arrow} ${styles.next}`}
        onClick={() => scroll(1)}
        aria-label={`Desplazar ${label} hacia adelante`}
      >
        ›
      </button>
    </div>
  );
}
