import { mockSeriesApi } from './mockSeries';
import {
  ApiError,
  IS_MOCK_API,
  getSeries,
  getPopularSeries,
  requestRecommendations,
  type Genre,
  type Recommendation,
} from './seriesService';
import {
  toBackendPreferences,
  type EffectiveRecommendationProfile,
} from '../features/recommendations/tasteProfile';

const RECOMMENDATION_TIMEOUT_MS = 7_000;

export interface PersonalizedRecommendationResult {
  recommendations: Recommendation[];
  source: 'recommendations' | 'popular' | 'mock';
}

export async function loadPersonalizedRecommendations(
  profile: EffectiveRecommendationProfile,
  genres: Genre[],
  signal: AbortSignal,
): Promise<PersonalizedRecommendationResult> {
  if (IS_MOCK_API) {
    return mockResult(profile, signal);
  }

  const timeoutController = new AbortController();
  const abortFromParent = () => timeoutController.abort();
  signal.addEventListener('abort', abortFromParent, { once: true });
  const timeout = setTimeout(
    () => timeoutController.abort(),
    RECOMMENDATION_TIMEOUT_MS,
  );

  try {
    const seedTitles = await Promise.all(
      profile.seedSeries.map(async (reference) => {
        try {
          return (await getSeries(reference, timeoutController.signal)).title;
        } catch {
          return null;
        }
      }),
    );
    const response = await requestRecommendations(
      {
        message: buildRecommendationMessage(profile, seedTitles),
        preferences: toBackendPreferences(profile, genres),
      },
      timeoutController.signal,
    );
    if (response.type === 'recommendations') {
      return {
        recommendations: filterRecommendations(
          response.recommendations,
          profile,
        ),
        source: 'recommendations',
      };
    }
  } catch (error) {
    if (signal.aborted) throw error;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abortFromParent);
  }

  try {
    const popular = await getPopularSeries(profile.genres[0] ?? null, signal);
    return {
      recommendations: filterRecommendations(
        popular.map((series) => ({
          series,
          reason: profile.subtitle,
        })),
        profile,
      ),
      source: 'popular',
    };
  } catch (error) {
    if (signal.aborted) throw error;
    return mockResult(profile, signal);
  }
}

function buildRecommendationMessage(
  profile: EffectiveRecommendationProfile,
  seedTitles: (string | null)[],
) {
  const seeds = seedTitles
    .filter((title): title is string => Boolean(title))
    .join(', ');
  return [
    'Recomiéndame series según estas preferencias.',
    profile.description,
    seeds ? `Series parecidas a: ${seeds}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function filterRecommendations(
  recommendations: Recommendation[],
  profile: EffectiveRecommendationProfile,
) {
  const excluded = new Set(
    profile.seedSeries.map(({ source, id }) => `${source}:${id}`),
  );
  const seen = new Set<string>();
  return recommendations.filter(({ series }) => {
    const key = `${series.source}:${series.id}`;
    if (excluded.has(key) || seen.has(key)) return false;
    const year = Number(series.firstAirDate.slice(0, 4));
    if (profile.minYear !== null && year < profile.minYear) return false;
    if (profile.maxYear !== null && year > profile.maxYear) return false;
    seen.add(key);
    return true;
  });
}

async function mockResult(
  profile: EffectiveRecommendationProfile,
  signal: AbortSignal,
): Promise<PersonalizedRecommendationResult> {
  try {
    const recommendations = await mockSeriesApi.getRecommendations(
      null,
      signal,
    );
    return {
      recommendations: filterRecommendations(
        recommendations.map((item) => ({
          ...item,
          reason: `${profile.subtitle}. ${item.reason}`,
        })),
        profile,
      ),
      source: 'mock',
    };
  } catch (error) {
    throw error instanceof ApiError
      ? error
      : new ApiError(
          'No pudimos cargar recomendaciones en este momento.',
          'RECOMMENDATION_ERROR',
        );
  }
}
