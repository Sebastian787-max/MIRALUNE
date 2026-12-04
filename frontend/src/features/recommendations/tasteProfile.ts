import type { Genre, Preferences, Series } from '../../services/seriesService';

export type TasteEra = 'recent' | 'decade' | 'classic' | 'any';
export type TasteLength = 'short' | 'long' | 'any';
export type TastePace = 'fast' | 'slow' | 'balanced';

export interface SeedSeries {
  source: string;
  id: string;
}

export interface TasteProfile {
  genres: number[];
  era: TasteEra;
  length: TasteLength;
  pace: TastePace;
  tone: string[];
  seedSeries: SeedSeries[];
  skipped: boolean;
}

export interface TasteAnswers {
  genres: string[];
  era: TasteEra;
  length: TasteLength;
  pace: TastePace;
  tone: string[];
  seedSeries: SeedSeries[];
}

export interface SessionInteraction {
  series: Series;
  reason: 'selection' | 'search';
  at: number;
}

export interface EffectiveRecommendationProfile {
  genres: number[];
  minYear: number | null;
  maxYear: number | null;
  description: string;
  seedSeries: SeedSeries[];
  subtitle: string;
}

const MIN_YEAR = 2017;
const RECENT_YEARS = 2;
const DECADE_YEARS = 10;
const SESSION_LIMIT = 5;

export function createEmptyTasteProfile(): TasteProfile {
  return {
    genres: [],
    era: 'any',
    length: 'any',
    pace: 'balanced',
    tone: [],
    seedSeries: [],
    skipped: true,
  };
}

export function mapTasteAnswersToProfile(
  answers: TasteAnswers,
  genres: Genre[],
): TasteProfile {
  const normalizedNames = new Set(
    answers.genres.flatMap(
      (name) => GENRE_ALIASES[normalize(name)] ?? [normalize(name)],
    ),
  );
  return {
    genres: genres
      .filter((genre) => normalizedNames.has(normalize(genre.name)))
      .map((genre) => genre.id),
    era: answers.era,
    length: answers.length,
    pace: answers.pace,
    tone: answers.tone,
    seedSeries: answers.seedSeries.slice(0, 3),
    skipped: false,
  };
}

export function mergeRecommendationProfile(
  saved: TasteProfile,
  interactions: SessionInteraction[],
  genres: Genre[],
  currentYear = new Date().getFullYear(),
): EffectiveRecommendationProfile {
  const recent = interactions.slice(-SESSION_LIMIT);
  const genreWeights = new Map<string, number>();
  recent.forEach((interaction, index) => {
    const weight = index + 1;
    interaction.series.genres.forEach((name) =>
      genreWeights.set(name, Math.max(genreWeights.get(name) ?? 0, weight)),
    );
  });
  const sessionGenres = genres
    .filter((genre) => genreWeights.has(genre.name))
    .sort(
      (a, b) =>
        (genreWeights.get(b.name) ?? 0) - (genreWeights.get(a.name) ?? 0),
    )
    .map((genre) => genre.id);
  const effectiveGenres = Array.from(
    new Set([...sessionGenres, ...saved.genres]),
  ).slice(0, 10);
  const { minYear, maxYear } = eraToYears(
    saved.era,
    currentYear,
    recent.at(-1)?.series,
  );
  const latest = recent.at(-1);
  const seedSeries = Array.from(
    new Map<string, SeedSeries>([
      ...saved.seedSeries.map(
        (item) => [`${item.source}:${item.id}`, item] as [string, SeedSeries],
      ),
      ...recent.map(
        (item) =>
          [
            `${item.series.source}:${item.series.id}`,
            { source: item.series.source, id: item.series.id },
          ] as [string, SeedSeries],
      ),
    ]).values(),
  );

  return {
    genres: effectiveGenres,
    minYear,
    maxYear,
    description: buildDescription(saved, latest?.series),
    seedSeries,
    subtitle: latest
      ? `Porque ${latest.reason === 'search' ? 'buscaste' : 'elegiste'} ${
          latest.series.title
        }`
      : saved.skipped
        ? 'Series populares para empezar'
        : buildTasteSubtitle(saved, genres),
  };
}

export function toBackendPreferences(
  profile: EffectiveRecommendationProfile,
  genres: Genre[],
): Preferences {
  return {
    genres: profile.genres
      .map((id) => genres.find((genre) => genre.id === id)?.name)
      .filter((name): name is string => Boolean(name)),
    excludedGenres: [],
    minYear: profile.minYear,
    maxYear: profile.maxYear,
    description: profile.description,
  };
}

function eraToYears(era: TasteEra, currentYear: number, latest?: Series) {
  if (latest) {
    const latestYear = Number(latest.firstAirDate.slice(0, 4));
    return {
      minYear: Math.max(MIN_YEAR, latestYear - 3),
      maxYear: currentYear,
    };
  }
  if (era === 'recent') {
    return {
      minYear: Math.max(MIN_YEAR, currentYear - RECENT_YEARS + 1),
      maxYear: currentYear,
    };
  }
  if (era === 'decade') {
    return {
      minYear: Math.max(MIN_YEAR, currentYear - DECADE_YEARS + 1),
      maxYear: currentYear,
    };
  }
  if (era === 'classic') {
    return { minYear: MIN_YEAR, maxYear: currentYear - 3 };
  }
  return { minYear: null, maxYear: null };
}

function buildDescription(saved: TasteProfile, latest?: Series) {
  const descriptors = [
    saved.length === 'short'
      ? 'prefiero pocas temporadas'
      : saved.length === 'long'
        ? 'me gustan las series largas'
        : '',
    saved.pace === 'fast'
      ? 'acción y ritmo constante'
      : saved.pace === 'slow'
        ? 'tramas lentas y profundas'
        : '',
    saved.tone.length ? `tono ${saved.tone.join(' o ')}` : '',
    latest ? `algo relacionado con ${latest.title}` : '',
  ];
  return descriptors.filter(Boolean).join(', ').slice(0, 300);
}

function buildTasteSubtitle(saved: TasteProfile, genres: Genre[]) {
  const names = genres
    .filter((genre) => saved.genres.includes(genre.id))
    .map((genre) => genre.name)
    .slice(0, 3);
  return names.length
    ? `Según tus gustos de ${names.join(', ')}`
    : 'Según tus preferencias';
}

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
    .trim();
}

const GENRE_ALIASES: Record<string, string[]> = {
  accion: ['accion', 'accion & aventura', 'action & adventure'],
  'ciencia ficcion': ['ciencia ficcion', 'sci-fi & fantasy'],
  fantasia: ['fantasia', 'sci-fi & fantasy'],
  'misterio/crimen': ['misterio', 'crimen'],
  'animacion/anime': ['animacion', 'anime'],
};
