import type { Recommendation, Series } from './seriesService';

export const INITIAL_RECOMMENDATION_LIMIT = 12;
export const MIN_SIMILAR_RECOMMENDATIONS = 6;

export function normalizeSearchText(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
    .trim();
}

export function seriesKey(series: Pick<Series, 'source' | 'id'>) {
  return `${series.source}:${series.id}`;
}

export function uniqueSeries<T extends Pick<Series, 'source' | 'id'>>(
  series: readonly T[],
  excluded?: ReadonlySet<string>,
): T[] {
  const seen = excluded ? new Set(excluded) : new Set<string>();
  return series.filter((item) => {
    const key = seriesKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function isAnime(series: Series) {
  if (
    !series.genres.some((genre) => normalizeSearchText(genre) === 'animacion')
  ) {
    return false;
  }
  const originalTitle = series.originalTitle ?? '';
  const hasJapaneseWriting =
    /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(
      originalTitle,
    );
  const context = normalizeSearchText(
    `${series.title} ${series.originalTitle ?? ''} ${series.synopsis ?? ''}`,
  );
  return (
    hasJapaneseWriting || context.includes('anime') || context.includes('manga')
  );
}

export function diversifyByGenre<T extends { genres: string[] }>(
  series: readonly T[],
  limit: number,
): T[] {
  const remaining = [...series];
  const selected: T[] = [];
  const representedGenres = new Set<string>();

  while (remaining.length > 0 && selected.length < limit) {
    const nextIndex = remaining.findIndex((item) =>
      item.genres.some(
        (genre) => !representedGenres.has(normalizeSearchText(genre)),
      ),
    );
    const [next] = remaining.splice(nextIndex < 0 ? 0 : nextIndex, 1);
    if (!next) break;
    selected.push(next);
    next.genres.forEach((genre) =>
      representedGenres.add(normalizeSearchText(genre)),
    );
  }

  return selected;
}

export function prioritizeRecommendations(
  recommendations: readonly Recommendation[],
  references: readonly Series[],
  preferredGenres: readonly string[],
  limit = INITIAL_RECOMMENDATION_LIMIT,
): Recommendation[] {
  const animePreferred =
    references.length > 0 &&
    references.filter(isAnime).length >= Math.ceil(references.length / 2);
  const normalizedGenres = new Set(preferredGenres.map(normalizeSearchText));

  return uniqueSeries(
    recommendations
      .slice()
      .sort(
        (a, b) =>
          recommendationScore(b.series, normalizedGenres, animePreferred) -
          recommendationScore(a.series, normalizedGenres, animePreferred),
      )
      .map(({ series }) => series),
  )
    .map((series) => recommendations.find((item) => item.series === series)!)
    .slice(0, limit);
}

export function rankSimilarSeries(
  candidates: readonly Series[],
  reference: Series,
  limit = INITIAL_RECOMMENDATION_LIMIT,
): Series[] {
  const referenceGenres = new Set(reference.genres.map(normalizeSearchText));
  const referenceYear = releaseYear(reference);
  const referenceIsAnime = isAnime(reference);

  return uniqueSeries(candidates, new Set([seriesKey(reference)]))
    .slice()
    .sort((a, b) => {
      const score =
        similarSeriesScore(
          b,
          referenceGenres,
          referenceIsAnime,
          referenceYear,
        ) -
        similarSeriesScore(a, referenceGenres, referenceIsAnime, referenceYear);
      return score || (b.rating ?? 0) - (a.rating ?? 0);
    })
    .slice(0, limit);
}

export function rankSeriesSearch(
  series: readonly Series[],
  query: string,
  limit: number,
) {
  const needle = normalizeSearchText(query);
  const words = needle.split(/\s+/).filter((word) => word.length > 1);
  return uniqueSeries(series)
    .map((item) => ({ item, score: searchScore(item, needle, words) }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || a.item.title.localeCompare(b.item.title, 'es'),
    )
    .slice(0, limit)
    .map(({ item }) => item);
}

function recommendationScore(
  series: Series,
  preferredGenres: ReadonlySet<string>,
  animePreferred: boolean,
) {
  const seriesGenres = series.genres.map(normalizeSearchText);
  const sharedGenres = seriesGenres.filter((genre) =>
    preferredGenres.has(genre),
  ).length;
  const animeScore = animePreferred
    ? isAnime(series)
      ? 100_000
      : -100_000
    : 0;
  return animeScore + sharedGenres * 10_000 + (series.rating ?? 0);
}

function similarSeriesScore(
  series: Series,
  referenceGenres: ReadonlySet<string>,
  referenceIsAnime: boolean,
  referenceYear: number,
) {
  const genres = series.genres.map(normalizeSearchText);
  const shared = genres.filter((genre) => referenceGenres.has(genre)).length;
  const allGenresMatch =
    shared === referenceGenres.size && referenceGenres.size > 0;
  const oneGenreMatches = shared > 0;
  const sameType = referenceIsAnime && isAnime(series);
  const sameEra =
    Math.abs((releaseYear(series) || referenceYear) - referenceYear) <= 5;

  return (
    (allGenresMatch ? 100_000 : 0) +
    (oneGenreMatches ? 50_000 + shared * 1_000 : 0) +
    (sameType ? 10_000 : 0) +
    (sameEra ? 1_000 : 0)
  );
}

function searchScore(series: Series, needle: string, words: string[]) {
  const title = normalizeSearchText(
    `${series.title} ${series.originalTitle ?? ''}`,
  );
  const description = normalizeSearchText(series.synopsis ?? '');
  const genres = normalizeSearchText(series.genres.join(' '));
  const searchable = `${description} ${genres}`;
  if (title.includes(needle)) return 100_000;
  if (searchable.includes(needle)) return 50_000;

  const titleWords = countWordMatches(title, words);
  const descriptionWords = countWordMatches(searchable, words);
  const matches = Math.max(titleWords, descriptionWords);
  const minimumMatches = Math.max(1, Math.ceil(words.length / 2));
  if (matches < minimumMatches) return 0;
  return (titleWords > 0 ? 20_000 : 10_000) + matches * 100;
}

function countWordMatches(text: string, words: string[]) {
  return words.filter((word) => text.includes(word)).length;
}

function releaseYear(series: Series) {
  return Number(series.firstAirDate.slice(0, 4)) || 0;
}
