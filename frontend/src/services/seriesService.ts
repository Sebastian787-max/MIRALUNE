import { mockSeriesApi } from './mockSeries';
import {
  MIN_SIMILAR_RECOMMENDATIONS,
  rankSeriesSearch,
  rankSimilarSeries,
  seriesKey,
  uniqueSeries,
} from './recommendationUtils';

export type RecommendationResponseType =
  'recommendations' | 'clarification' | 'no_results' | 'out_of_scope';

export interface Series {
  id: string;
  source: string;
  title: string;
  originalTitle?: string | null;
  firstAirDate: string;
  genres: string[];
  synopsis?: string | null;
  posterUrl?: string | null;
  rating?: number | null;
  sourceUrl?: string | null;
}

export interface WatchProviders {
  region: string;
  providers: WatchProvider[];
  link: string | null;
}

export interface WatchProvider {
  name: string;
  logoUrl: string | null;
}

export interface WatchRegion {
  code: string;
  name: string;
}

export interface Preferences {
  genres: string[];
  excludedGenres: string[];
  minYear: number | null;
  maxYear: number | null;
  description: string | null;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string | null;
}

export interface Recommendation {
  series: Series;
  reason: string;
}

export interface RecommendationRequest {
  message: string;
  preferences?: Preferences;
  context?: Message[];
}

export interface RecommendationResponse {
  type: RecommendationResponseType;
  message: string;
  preferences: Preferences;
  recommendations: Recommendation[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface SeriesRef {
  source: string;
  id: string;
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
  };
}

export class ApiError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export const IS_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';
const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000';
const UNAPPROVED_ENDPOINTS_ENABLED =
  import.meta.env.VITE_ENABLE_UNAPPROVED_ENDPOINTS === 'true';
const knownSeries = new Map<string, Series>();

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...init.headers,
      },
    });
  } catch (error) {
    if (init.signal?.aborted) throw error;
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
      'NETWORK_ERROR',
    );
  }

  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(
      body?.error?.message ?? 'El servidor no pudo completar la solicitud.',
      body?.error?.code ?? `HTTP_${response.status}`,
    );
  }

  return (await response.json()) as T;
}

function ensureApprovedEndpointFeature() {
  if (UNAPPROVED_ENDPOINTS_ENABLED) return;
  throw new ApiError(
    'Esta función todavía no está disponible en el backend.',
    'ENDPOINT_PENDING_APPROVAL',
  );
}

function parseRecommendationResponse(
  response: RecommendationResponse,
): RecommendationResponse {
  const supportedTypes: RecommendationResponseType[] = [
    'recommendations',
    'clarification',
    'no_results',
    'out_of_scope',
  ];
  if (!supportedTypes.includes(response.type)) {
    throw new ApiError(
      'El servidor devolvió una respuesta no válida.',
      'INVALID_PROVIDER_RESPONSE',
    );
  }
  return response;
}

export async function requestRecommendations(
  payload: RecommendationRequest,
  signal?: AbortSignal,
): Promise<RecommendationResponse> {
  if (IS_MOCK_API) {
    return mockSeriesApi.requestRecommendations(payload, signal);
  }
  const response = await request<RecommendationResponse>(
    '/api/recommendations',
    {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
  rememberSeries(response.recommendations.map(({ series }) => series));
  return parseRecommendationResponse(response);
}

export async function getSeries(ref: SeriesRef, signal?: AbortSignal) {
  if (IS_MOCK_API || ref.source === 'demo') {
    const series = await mockSeriesApi.getSeries(ref, signal);
    rememberSeries([series]);
    return series;
  }
  const series = await request<Series>(
    `/api/series/${encodeURIComponent(ref.source)}/${encodeURIComponent(ref.id)}`,
    { signal },
  );
  rememberSeries([series]);
  return series;
}

export function getWatchProviders(
  ref: SeriesRef,
  region: string,
  signal?: AbortSignal,
): Promise<WatchProviders | null> {
  if (IS_MOCK_API || ref.source === 'demo') return Promise.resolve(null);
  return request<WatchProviders>(
    `/api/series/${encodeURIComponent(ref.source)}/${encodeURIComponent(ref.id)}/watch-providers?region=${encodeURIComponent(region)}`,
    { signal },
  );
}

export function getWatchRegions(signal?: AbortSignal): Promise<WatchRegion[]> {
  if (IS_MOCK_API) return mockSeriesApi.getWatchRegions(signal);
  return request<{ regions: WatchRegion[] }>('/api/watch-regions', {
    signal,
  }).then((body) => body.regions);
}

export function getGenres(signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.getGenres(signal);
  return request<{ genres: Genre[] }>('/api/genres', { signal }).then(
    (body) => body.genres,
  );
}

/** Carga recomendaciones personalizadas desde el backend real o de demostración. */
export async function getRecommendations(
  seed: SeriesRef | null,
  signal?: AbortSignal,
): Promise<Recommendation[]> {
  if (IS_MOCK_API || seed?.source === 'demo') {
    return mockSeriesApi.getRecommendations(seed, signal);
  }

  let message = 'Recomiéndame series de televisión populares y bien valoradas.';
  let preferences: Preferences | undefined;
  let baseSeries: Series | undefined;
  if (seed) {
    baseSeries = await getSeries(seed, signal);
    message = `Recomiéndame series parecidas a «${baseSeries.title}».`;
    preferences = {
      genres: baseSeries.genres,
      excludedGenres: [],
      minYear: null,
      maxYear: null,
      description: null,
    };
  }

  const initial: Recommendation[] = [];
  let providerError: unknown;
  try {
    const response = await requestRecommendations(
      { message, preferences },
      signal,
    );
    if (response.type === 'clarification' || response.type === 'out_of_scope') {
      throw new ApiError(
        response.message,
        `RECOMMENDATION_${response.type.toUpperCase()}`,
      );
    }
    initial.push(...response.recommendations);
  } catch (error) {
    if (signal?.aborted) throw error;
    providerError = error;
  }

  if (!seed) return initial;

  if (!baseSeries) return initial;
  const candidates = initial.map(({ series }) => series);
  if (candidates.length < MIN_SIMILAR_RECOMMENDATIONS) {
    try {
      const genres = await getGenres(signal);
      for (const genreName of baseSeries.genres.slice(0, 2)) {
        const genreId = genres.find(({ name }) => name === genreName)?.id;
        if (genreId === undefined) continue;
        candidates.push(...(await getPopularSeries(genreId, signal)));
      }
      if (
        uniqueSeries(candidates, new Set([seriesKey(baseSeries)])).length <
        MIN_SIMILAR_RECOMMENDATIONS
      ) {
        candidates.push(...(await getPopularSeries(null, signal)));
      }
    } catch (error) {
      if (signal?.aborted) throw error;
      if (initial.length === 0 && providerError) throw providerError;
    }
  }
  const reasons = new Map(
    initial.map(({ series, reason }) => [seriesKey(series), reason]),
  );
  return rankSimilarSeries(candidates, baseSeries).map((series) => ({
    series,
    reason:
      reasons.get(seriesKey(series)) ??
      `Comparte géneros o contexto con ${baseSeries.title}.`,
  }));
}

/** Busca series verificadas cuando el modo API está habilitado. */
export async function searchSeries(text: string, signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.searchSeries(text, signal);
  ensureApprovedEndpointFeature();
  const params = new URLSearchParams({ q: text, limit: '8' });
  try {
    const body = await request<{ results: Series[] }>(
      `/api/series/search?${params.toString()}`,
      { signal },
    );
    rememberSeries(body.results);
  } catch (error) {
    if (signal?.aborted) throw error;
    const local = rankSeriesSearch([...knownSeries.values()], text, 8);
    if (local.length > 0) return local;
    throw error;
  }
  return rankSeriesSearch([...knownSeries.values()], text, 8);
}

/** Carga series populares del catálogo cuando el modo API está habilitado. */
export async function getPopularSeries(
  genreId: number | null,
  signal?: AbortSignal,
) {
  if (IS_MOCK_API) return mockSeriesApi.getPopularSeries(genreId, signal);
  ensureApprovedEndpointFeature();
  const params = new URLSearchParams({ limit: '20' });
  if (genreId !== null) params.set('genreId', String(genreId));
  const body = await request<{ results: Series[] }>(
    `/api/series/popular?${params.toString()}`,
    { signal },
  );
  rememberSeries(body.results);
  return body.results;
}

function rememberSeries(series: readonly Series[]) {
  series.forEach((item) => knownSeries.set(seriesKey(item), item));
}
