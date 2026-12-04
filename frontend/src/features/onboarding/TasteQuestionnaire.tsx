import { useEffect, useMemo, useRef, useState } from 'react';
import { MoonLogo } from '../../components/MoonLogo';
import { useAsync } from '../../hooks/useAsync';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  getGenres,
  searchSeries,
  type Series,
} from '../../services/seriesService';
import {
  createEmptyTasteProfile,
  mapTasteAnswersToProfile,
  type TasteAnswers,
  type TasteProfile,
} from '../recommendations/tasteProfile';
import styles from './TasteQuestionnaire.module.css';

const GENRES = [
  'Acción',
  'Comedia',
  'Drama',
  'Terror',
  'Ciencia ficción',
  'Fantasía',
  'Romance',
  'Misterio/Crimen',
  'Animación/Anime',
  'Documental',
];

interface TasteQuestionnaireProps {
  onComplete: (profile: TasteProfile) => void;
}

const initialAnswers: TasteAnswers = {
  genres: [],
  era: 'any',
  length: 'any',
  pace: 'balanced',
  tone: [],
  seedSeries: [],
};

export function TasteQuestionnaire({ onComplete }: TasteQuestionnaireProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(initialAnswers);
  const [search, setSearch] = useState('');
  const [selectedSeeds, setSelectedSeeds] = useState<Series[]>([]);
  const genres = useAsync(getGenres);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const searchLoader = useMemo(
    () =>
      debouncedSearch.length >= 2
        ? (signal: AbortSignal) => searchSeries(debouncedSearch, signal)
        : null,
    [debouncedSearch],
  );
  const suggestions = useAsync(searchLoader);

  useEffect(() => headingRef.current?.focus(), [step]);

  const toggle = (field: 'genres' | 'tone', value: string) =>
    setAnswers((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));

  const finish = () => {
    if (genres.state.status !== 'success') return;
    onComplete(
      mapTasteAnswersToProfile(
        {
          ...answers,
          seedSeries: selectedSeeds.map(({ source, id }) => ({
            source,
            id,
          })),
        },
        genres.state.data,
      ),
    );
  };

  const next = () => {
    if (step === 5) finish();
    else setStep((current) => current + 1);
  };

  const addSeed = (series: Series) => {
    if (
      selectedSeeds.length >= 3 ||
      selectedSeeds.some(
        (item) => item.source === series.source && item.id === series.id,
      )
    ) {
      return;
    }
    setSelectedSeeds((current) => [...current, series]);
    setSearch('');
  };

  let question;
  if (step === 0) {
    question = (
      <ChoiceGrid>
        {GENRES.map((genre) => (
          <ChoiceButton
            key={genre}
            selected={answers.genres.includes(genre)}
            onClick={() => toggle('genres', genre)}
          >
            {genre}
          </ChoiceButton>
        ))}
      </ChoiceGrid>
    );
  } else if (step === 1) {
    question = (
      <ChoiceGrid>
        {[
          ['recent', 'Estrenos de los últimos 2 años'],
          ['decade', 'De los últimos 10 años'],
          ['classic', 'Clásicas (desde 2017)'],
          ['any', 'Me da igual'],
        ].map(([value, label]) => (
          <ChoiceButton
            key={value}
            selected={answers.era === value}
            onClick={() =>
              setAnswers((current) => ({
                ...current,
                era: value as TasteAnswers['era'],
              }))
            }
          >
            {label}
          </ChoiceButton>
        ))}
      </ChoiceGrid>
    );
  } else if (step === 2) {
    question = (
      <ChoiceGrid>
        {[
          ['short', 'Pocas temporadas y cerrar rápido'],
          ['long', 'Series largas'],
          ['any', 'Me da igual'],
        ].map(([value, label]) => (
          <ChoiceButton
            key={value}
            selected={answers.length === value}
            onClick={() =>
              setAnswers((current) => ({
                ...current,
                length: value as TasteAnswers['length'],
              }))
            }
          >
            {label}
          </ChoiceButton>
        ))}
      </ChoiceGrid>
    );
  } else if (step === 3) {
    question = (
      <ChoiceGrid>
        {[
          ['fast', 'Acción constante'],
          ['slow', 'Trama lenta y profunda'],
          ['balanced', 'Equilibrado'],
        ].map(([value, label]) => (
          <ChoiceButton
            key={value}
            selected={answers.pace === value}
            onClick={() =>
              setAnswers((current) => ({
                ...current,
                pace: value as TasteAnswers['pace'],
              }))
            }
          >
            {label}
          </ChoiceButton>
        ))}
      </ChoiceGrid>
    );
  } else if (step === 4) {
    question = (
      <ChoiceGrid>
        {['Ligero y divertido', 'Oscuro e intenso', 'Emotivo', 'Mezcla'].map(
          (tone) => (
            <ChoiceButton
              key={tone}
              selected={answers.tone.includes(tone)}
              onClick={() => toggle('tone', tone)}
            >
              {tone}
            </ChoiceButton>
          ),
        )}
      </ChoiceGrid>
    );
  } else {
    question = (
      <div className={styles.seedSearch}>
        <label htmlFor="favorite-series">
          Series favoritas (opcional, máximo 3)
        </label>
        <input
          id="favorite-series"
          type="search"
          value={search}
          disabled={selectedSeeds.length >= 3}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Escribe al menos 2 caracteres"
        />
        {suggestions.state.status === 'success' &&
          suggestions.state.data.length > 0 && (
            <ul className={styles.suggestions} aria-label="Series sugeridas">
              {suggestions.state.data.map((series) => (
                <li key={`${series.source}-${series.id}`}>
                  <button type="button" onClick={() => addSeed(series)}>
                    {series.title}
                  </button>
                </li>
              ))}
            </ul>
          )}
        {suggestions.state.status === 'error' && (
          <p className={styles.inlineStatus}>{suggestions.state.message}</p>
        )}
        <div className={styles.selectedSeeds}>
          {selectedSeeds.map((series) => (
            <button
              key={`${series.source}-${series.id}`}
              type="button"
              onClick={() =>
                setSelectedSeeds((current) =>
                  current.filter(
                    (item) =>
                      item.source !== series.source || item.id !== series.id,
                  ),
                )
              }
              aria-label={`Quitar ${series.title}`}
            >
              {series.title} ×
            </button>
          ))}
        </div>
      </div>
    );
  }

  const titles = [
    '¿Qué géneros te gustan?',
    '¿Prefieres series actuales o clásicas?',
    '¿Qué duración prefieres?',
    '¿Qué ritmo te gusta?',
    '¿Qué tono prefieres?',
    '¿Qué series te encantaron?',
  ];

  return (
    <main className={styles.page}>
      <MoonLogo className={styles.logo} />
      <section className={styles.card} aria-labelledby="taste-question">
        <div className={styles.progressMeta}>
          <span>Paso {step + 1} de 6</span>
          <button
            type="button"
            className={styles.skip}
            onClick={() => onComplete(createEmptyTasteProfile())}
          >
            Omitir
          </button>
        </div>
        <div
          className={styles.progress}
          role="progressbar"
          aria-label="Progreso del cuestionario"
          aria-valuemin={1}
          aria-valuemax={6}
          aria-valuenow={step + 1}
        >
          <span style={{ width: `${((step + 1) / 6) * 100}%` }} />
        </div>
        <h1 id="taste-question" ref={headingRef} tabIndex={-1}>
          {titles[step]}
        </h1>
        <div key={step} className={styles.question}>
          {question}
        </div>
        {genres.state.status === 'error' && (
          <p className={styles.inlineStatus} role="alert">
            No pudimos cargar los géneros. Puedes omitir el cuestionario.
          </p>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setStep((current) => Math.max(0, current - 1))}
            disabled={step === 0}
          >
            Atrás
          </button>
          <button
            type="button"
            onClick={next}
            disabled={step === 5 && genres.state.status !== 'success'}
          >
            {step === 5 ? 'Ver recomendaciones' : 'Continuar'}
          </button>
        </div>
      </section>
    </main>
  );
}

function ChoiceGrid({ children }: { children: React.ReactNode }) {
  return <div className={styles.choices}>{children}</div>;
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={styles.choice}
      aria-pressed={selected}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
