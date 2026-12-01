import { mockSeriesApi } from './mockSeries';

/** Contratos del backend (PROJECT_SPEC.md §6). Los campos opcionales ausentes no se inventan. */
export interface Rating {
  value: number;
  scale: number;
}

export interface Series {
  id: number;
  source: string;
  title: string;
  originalTitle?: string;
  firstAirDate: string;
  genres: string[];
  synopsis?: string;
  posterUrl?: string;
  rating?: Rating;
  sourceUrl?: string;
}

export interface Recommendation {
  series: Series;
  reason: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface SeriesRef {
  source: string;
  id: number;
}

/** Error con un mensaje apto para mostrarse al usuario. */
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
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

const SEARCH_LIMIT = 8;
const ROW_LIMIT = 20;

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
      'network',
    );
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { code?: string; message?: string };
    } | null;
    throw new ApiError(
      body?.error?.message ?? 'El servidor no pudo completar la solicitud.',
      body?.error?.code ?? `http_${response.status}`,
    );
  }
  return (await response.json()) as T;
}

function toQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) search.set(key, String(value));
  }
  return search.toString();
}

export function searchSeries(text: string, signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.searchSeries(text, signal);
  return request<{ results: Series[] }>(
    `/api/series/search?${toQuery({ q: text, limit: SEARCH_LIMIT })}`,
    signal,
  ).then((body) => body.results);
}

export function getSeries(ref: SeriesRef, signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.getSeries(ref, signal);
  return request<Series>(
    `/api/series/${encodeURIComponent(ref.source)}/${ref.id}`,
    signal,
  );
}

/** Con `seed` devuelve series parecidas; sin él, recomendaciones generales («Para ti»). */
export function getRecommendations(
  seed: SeriesRef | null,
  signal?: AbortSignal,
) {
  if (IS_MOCK_API) return mockSeriesApi.getRecommendations(seed, signal);
  const params = { source: seed?.source, seriesId: seed?.id, limit: ROW_LIMIT };
  return request<{ results: Recommendation[] }>(
    `/api/recommendations?${toQuery(params)}`,
    signal,
  ).then((body) => body.results);
}

/** Populares en general o, con `genreId`, las populares de ese género. */
export function getPopularSeries(genreId: number | null, signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.getPopularSeries(genreId, signal);
  const params = { genreId: genreId ?? undefined, limit: ROW_LIMIT };
  return request<{ results: Series[] }>(
    `/api/series/popular?${toQuery(params)}`,
    signal,
  ).then((body) => body.results);
}

export function getGenres(signal?: AbortSignal) {
  if (IS_MOCK_API) return mockSeriesApi.getGenres(signal);
  return request<{ genres: Genre[] }>('/api/genres', signal).then(
    (body) => body.genres,
  );
}
