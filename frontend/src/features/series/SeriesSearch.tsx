import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useAsync } from '../../hooks/useAsync';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { searchSeries, type Series } from '../../services/seriesService';
import { getReleaseYear } from '../../utils/seriesFormat';
import styles from './SeriesSearch.module.css';

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

interface SeriesSearchProps {
  onSelect: (series: Series) => void;
  onSearchSelect?: (series: Series) => void;
}

/** Buscador con autocompletado (patrón combobox de WAI-ARIA). */
export function SeriesSearch({ onSelect, onSearchSelect }: SeriesSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-option-${index}`;

  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, DEBOUNCE_MS);
  const load = useMemo(
    () =>
      debouncedQuery.length >= MIN_QUERY_LENGTH
        ? (signal: AbortSignal) => searchSeries(debouncedQuery, signal)
        : null,
    [debouncedQuery],
  );
  const { state, retry } = useAsync(load);

  const isWaitingDebounce = trimmedQuery !== debouncedQuery;
  const results =
    state.status === 'success' && !isWaitingDebounce ? state.data : [];
  const isPanelVisible = isOpen && trimmedQuery.length >= MIN_QUERY_LENGTH;

  const choose = (series: Series) => {
    if (onSearchSelect) onSearchSelect(series);
    else onSelect(series);
    setQuery(series.title);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'Enter' && activeIndex >= 0 && results[activeIndex]) {
      event.preventDefault();
      choose(results[activeIndex]);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setIsOpen(true);
    if (results.length === 0) return;
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActiveIndex((index) => (index + step + results.length) % results.length);
  };

  let status: string | null = null;
  if (isWaitingDebounce || state.status === 'loading') status = 'Buscando…';
  else if (state.status === 'error') status = state.message;
  else if (state.status === 'success' && results.length === 0) {
    status = `No encontramos series para «${trimmedQuery}».`;
  }

  return (
    <div className={styles.search}>
      <label htmlFor={`${listboxId}-input`} className="visually-hidden">
        Buscar series
      </label>
      <span className={styles.icon} aria-hidden="true">
        ⌕
      </span>
      <input
        id={`${listboxId}-input`}
        className={styles.input}
        type="search"
        role="combobox"
        placeholder="Busca una serie que te guste…"
        autoComplete="off"
        value={query}
        maxLength={100}
        aria-autocomplete="list"
        aria-expanded={isPanelVisible && results.length > 0}
        aria-controls={listboxId}
        aria-activedescendant={
          activeIndex >= 0 ? optionId(activeIndex) : undefined
        }
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
      />

      <div className={styles.panel} hidden={!isPanelVisible}>
        <ul
          id={listboxId}
          role="listbox"
          aria-label="Sugerencias"
          className={styles.list}
        >
          {results.map((series, index) => (
            <li
              key={`${series.source}-${series.id}`}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              className={styles.option}
              // mousedown en vez de click: se adelanta al blur que cierra el panel.
              onMouseDown={(event) => {
                event.preventDefault();
                choose(series);
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className={styles.optionTitle}>{series.title}</span>
              <span className={styles.optionMeta}>
                {getReleaseYear(series.firstAirDate)} ·{' '}
                {series.genres.join(', ')}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.status} role="status">
          {isPanelVisible ? status : null}
          {isPanelVisible && state.status === 'error' && !isWaitingDebounce && (
            <button
              type="button"
              className={styles.retry}
              onMouseDown={(event) => event.preventDefault()}
              onClick={retry}
            >
              Reintentar
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
