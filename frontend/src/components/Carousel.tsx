import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import { prefersReducedMotion } from '../utils/motion';
import styles from './Carousel.module.css';

interface CarouselProps {
  /** Nombre accesible de la lista, p. ej. «Populares». */
  label: string;
  /** Tarjetas que se repiten en el carrusel. */
  children: ReactNode;
}

const MIN_ITEMS_PER_CYCLE = 8;

/** Lista horizontal desplazable con botones de avance para ratón y teclado. */
export function Carousel({ label, children }: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const segmentWidthRef = useRef(0);
  const items = Children.toArray(children);
  const repetitionsPerCycle =
    items.length === 0
      ? 0
      : Math.max(1, Math.ceil(MIN_ITEMS_PER_CYCLE / items.length));
  const cycleItems = Array.from(
    { length: repetitionsPerCycle },
    () => items,
  ).flat();
  const itemSignature = items
    .map((item, index) =>
      isValidElement(item) && item.key !== null ? item.key : index,
    )
    .join('|');

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const firstItem = track.children.item(0);
    const nextCycleItem = track.children.item(cycleItems.length);
    if (
      !(firstItem instanceof HTMLElement) ||
      !(nextCycleItem instanceof HTMLElement)
    ) {
      return;
    }

    segmentWidthRef.current = nextCycleItem.offsetLeft - firstItem.offsetLeft;
    track
      .querySelectorAll<HTMLElement>(
        '[aria-hidden="true"] a[href], [aria-hidden="true"] button, [aria-hidden="true"] input, [aria-hidden="true"] select, [aria-hidden="true"] textarea, [aria-hidden="true"] [tabindex]',
      )
      .forEach((element) => {
        element.tabIndex = -1;
      });
    track.scrollLeft = segmentWidthRef.current;
  }, [cycleItems.length, itemSignature, items.length]);

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    track?.scrollBy?.({
      left: direction * track.clientWidth * 0.85,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const keepLooping = () => {
    const track = trackRef.current;
    const segmentWidth = segmentWidthRef.current;
    if (!track || segmentWidth === 0) return;
    if (track.scrollLeft < segmentWidth) {
      track.scrollLeft += segmentWidth;
    } else if (track.scrollLeft >= segmentWidth * 2) {
      track.scrollLeft -= segmentWidth;
    }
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
      <ul
        ref={trackRef}
        className={styles.track}
        aria-label={label}
        onScroll={keepLooping}
      >
        {[0, 1, 2].flatMap((cycle) =>
          cycleItems.map((item, index) => {
            const isAccessibleCopy = cycle === 1 && index < items.length;
            return (
              <li key={`${cycle}-${index}`} aria-hidden={!isAccessibleCopy}>
                {item}
              </li>
            );
          }),
        )}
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
