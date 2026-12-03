import {
  Children,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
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

/** Lista horizontal desplazable con botones de avance para ratón y teclado. */
export function Carousel({ label, children }: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const segmentWidthRef = useRef(0);
  const items = uniqueChildren(Children.toArray(children));
  const [isLooping, setIsLooping] = useState(false);
  const itemSignature = items
    .map((item, index) =>
      isValidElement(item) && item.key !== null ? item.key : index,
    )
    .join('|');

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const firstItem = track.children.item(0);
      if (!(firstItem instanceof HTMLElement)) {
        setIsLooping(false);
        return;
      }
      const itemWidth = firstItem.getBoundingClientRect().width;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      const visibleItems =
        itemWidth > 0
          ? Math.max(
              1,
              Math.floor((track.clientWidth + gap) / (itemWidth + gap)),
            )
          : items.length + 1;
      setIsLooping(items.length > visibleItems);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, [itemSignature, items.length]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track || !isLooping) {
      segmentWidthRef.current = 0;
      return;
    }
    const firstItem = track.children.item(0);
    const nextCycleItem = track.children.item(items.length);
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
  }, [isLooping, itemSignature, items.length]);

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
      {isLooping && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.previous}`}
          onClick={() => scroll(-1)}
          aria-label={`Desplazar ${label} hacia atrás`}
        >
          ‹
        </button>
      )}
      <ul
        ref={trackRef}
        className={styles.track}
        aria-label={label}
        onScroll={keepLooping}
      >
        {(isLooping ? [0, 1, 2] : [0]).flatMap((cycle) =>
          items.map((item, index) => {
            const isAccessibleCopy =
              (!isLooping || cycle === 1) && index < items.length;
            return (
              <li key={`${cycle}-${index}`} aria-hidden={!isAccessibleCopy}>
                {item}
              </li>
            );
          }),
        )}
      </ul>
      {isLooping && (
        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          onClick={() => scroll(1)}
          aria-label={`Desplazar ${label} hacia adelante`}
        >
          ›
        </button>
      )}
    </div>
  );
}

function uniqueChildren(items: ReactNode[]) {
  const seen = new Set<string>();
  return items.filter((item, index) => {
    const key =
      isValidElement(item) && item.key !== null
        ? String(item.key)
        : `index:${index}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
