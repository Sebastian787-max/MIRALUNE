import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  diversifyByGenre,
  INITIAL_RECOMMENDATION_LIMIT,
  prioritizeRecommendations,
  rankSimilarSeries,
} from '../services/recommendationUtils';

const defaultPreferences = {
  genres: [],
  excludedGenres: [],
  minYear: null,
  maxYear: null,
  description: null,
};

async function loadRealServices(allowCatalogEndpoints = false) {
  vi.stubEnv('VITE_USE_MOCK_API', 'false');
  vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');
  vi.stubEnv('VITE_ENABLE_UNAPPROVED_ENDPOINTS', String(allowCatalogEndpoints));
  vi.resetModules();
  return import('../services/seriesService');
}

async function loadMockServices() {
  vi.stubEnv('VITE_USE_MOCK_API', 'true');
  vi.resetModules();
  return import('../services/seriesService');
}

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('requestRecommendations', () => {
  test.each([
    'recommendations',
    'clarification',
    'no_results',
    'out_of_scope',
  ] as const)('interpreta la respuesta %s', async (type) => {
    const responseBody = {
      type,
      message: `Respuesta ${type}`,
      preferences: defaultPreferences,
      recommendations:
        type === 'recommendations'
          ? [
              {
                series: {
                  id: '123',
                  source: 'tmdb',
                  title: 'Serie verificada',
                  firstAirDate: '2024-01-02',
                  genres: ['Drama'],
                  rating: 7.8,
                },
                reason: 'Coincide con tus preferencias',
              },
            ]
          : [],
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify(responseBody), { status: 200 }),
      );
    vi.stubGlobal('fetch', fetchMock);
    const { requestRecommendations } = await loadRealServices();
    const controller = new AbortController();

    const response = await requestRecommendations(
      {
        message: 'Quiero una serie de misterio',
        preferences: defaultPreferences,
        context: [{ role: 'user', content: 'Sin contenido violento' }],
      },
      controller.signal,
    );

    expect(response.type).toBe(type);
    expect(response.recommendations).toHaveLength(
      type === 'recommendations' ? 1 : 0,
    );
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8000/api/recommendations',
      expect.objectContaining({
        method: 'POST',
        signal: controller.signal,
        headers: expect.objectContaining({
          Accept: 'application/json',
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  test('muestra el error estructurado del backend', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: 'RATE_LIMITED',
              message: 'Se alcanzó temporalmente el límite de consultas.',
            },
          }),
          { status: 429 },
        ),
      ),
    );
    const { requestRecommendations } = await loadRealServices();

    await expect(
      requestRecommendations({ message: 'Busca una serie' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      code: 'RATE_LIMITED',
      message: 'Se alcanzó temporalmente el límite de consultas.',
    });
  });
});

describe('getRecommendations', () => {
  test('solicita recomendaciones populares al backend en modo real', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          type: 'recommendations',
          message: 'Opciones para ti.',
          preferences: defaultPreferences,
          recommendations: [],
        }),
        { status: 200 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { getRecommendations } = await loadRealServices();

    await getRecommendations(null);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'http://localhost:8000/api/recommendations',
    );
    expect(
      JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body)),
    ).toMatchObject({
      message: 'Recomiéndame series de televisión populares y bien valoradas.',
    });
  });

  test('usa los géneros y el título de la ficha al pedir series parecidas', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 'seed',
            source: 'tmdb',
            title: 'Serie base',
            firstAirDate: '2022-01-01',
            genres: ['Drama'],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            type: 'recommendations',
            message: 'Una serie similar.',
            preferences: defaultPreferences,
            recommendations: [
              {
                series: {
                  id: 'seed',
                  source: 'tmdb',
                  title: 'Serie base',
                  firstAirDate: '2022-01-01',
                  genres: ['Drama'],
                },
                reason: 'Es la serie de referencia.',
              },
              {
                series: {
                  id: 'other',
                  source: 'tmdb',
                  title: 'Otra serie',
                  firstAirDate: '2023-01-01',
                  genres: ['Drama'],
                },
                reason: 'Comparte el género.',
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ genres: [{ id: 18, name: 'Drama' }] }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: Array.from({ length: 5 }, (_, index) => ({
              id: `popular-${index}`,
              source: 'tmdb',
              title: `Drama popular ${index}`,
              firstAirDate: '2023-01-01',
              genres: ['Drama'],
            })),
          }),
          { status: 200 },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);
    const { getRecommendations } = await loadRealServices(true);

    const result = await getRecommendations({ source: 'tmdb', id: 'seed' });

    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(
      JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)),
    ).toMatchObject({
      message: 'Recomiéndame series parecidas a «Serie base».',
      preferences: { genres: ['Drama'] },
    });
    expect(result).toHaveLength(6);
    expect(new Set(result.map(({ series }) => series.id)).size).toBe(6);
    expect(result.map(({ series }) => series.id)).not.toContain('seed');
  });
});

test('prepara doce recomendaciones y prioriza géneros distintos', () => {
  const candidates = Array.from({ length: 20 }, (_, index) => ({
    id: String(index),
    source: 'tmdb',
    title: `Serie ${index}`,
    firstAirDate: '2024-01-01',
    genres: index < 8 ? ['Drama'] : [`Género ${index - 8}`],
  }));

  const recommendations = diversifyByGenre(
    candidates,
    INITIAL_RECOMMENDATION_LIMIT,
  );

  expect(recommendations).toHaveLength(12);
  expect(
    new Set(recommendations.slice(0, 4).flatMap(({ genres }) => genres)).size,
  ).toBe(4);
});

test('prioriza anime sobre rating y popularidad de otros géneros', () => {
  const reference = {
    id: 'jujutsu',
    source: 'tmdb',
    title: 'Jujutsu Kaisen',
    originalTitle: '呪術廻戦',
    firstAirDate: '2020-10-03',
    genres: ['Animación', 'Action & Adventure', 'Sci-Fi & Fantasy'],
    rating: 8.5,
  };
  const candidates = [
    {
      series: {
        id: 'live-action',
        source: 'tmdb',
        title: 'Serie de acción real',
        firstAirDate: '2025-01-01',
        genres: ['Action & Adventure', 'Drama'],
        rating: 9.8,
      },
      reason: 'Muy popular',
    },
    {
      series: {
        id: 'anime',
        source: 'tmdb',
        title: 'Anime recomendado',
        originalTitle: '新しいアニメ',
        firstAirDate: '2024-01-01',
        genres: ['Animación', 'Sci-Fi & Fantasy'],
        rating: 7.1,
      },
      reason: 'Comparte origen y tipo',
    },
  ];

  const result = prioritizeRecommendations(
    candidates,
    [reference],
    ['Animación', 'Sci-Fi & Fantasy'],
  );

  expect(result[0]?.series.id).toBe('anime');
  expect(result[1]?.series.id).toBe('live-action');
});

test('completa al menos seis parecidas distintas y relaja los géneros', () => {
  const reference = {
    id: 'base',
    source: 'tmdb',
    title: 'Serie base',
    firstAirDate: '2024-01-01',
    genres: ['Drama', 'Comedia'],
  };
  const candidates = [
    ...Array.from({ length: 2 }, (_, index) => ({
      id: `exact-${index}`,
      source: 'tmdb',
      title: `Coincidencia exacta ${index}`,
      firstAirDate: '2023-01-01',
      genres: ['Drama', 'Comedia'],
    })),
    ...Array.from({ length: 4 }, (_, index) => ({
      id: `one-${index}`,
      source: 'tmdb',
      title: `Coincidencia parcial ${index}`,
      firstAirDate: '2022-01-01',
      genres: [index % 2 ? 'Drama' : 'Comedia', 'Misterio'],
    })),
    {
      id: 'base',
      source: 'tmdb',
      title: 'Serie base',
      firstAirDate: '2024-01-01',
      genres: ['Drama', 'Comedia'],
    },
  ];

  const result = rankSimilarSeries(candidates, reference);

  expect(result).toHaveLength(6);
  expect(new Set(result.map(({ id }) => id)).size).toBe(6);
  expect(result.map(({ id }) => id)).not.toContain('base');
});

test('la API simulada completa seis parecidas sin repetir la semilla', async () => {
  const { getRecommendations } = await loadMockServices();

  const result = await getRecommendations({ source: 'demo', id: '3' });
  const ids = result.map(({ series }) => series.id);

  expect(result.length).toBeGreaterThanOrEqual(6);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).not.toContain('3');
});

test('usa id string en la ruta codificada de detalle', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        id: 'abc/123',
        source: 'tmdb',
        title: 'Serie verificada',
        firstAirDate: '2024-01-02',
        genres: [],
        rating: null,
      }),
      { status: 200 },
    ),
  );
  vi.stubGlobal('fetch', fetchMock);
  const { getSeries } = await loadRealServices();

  const result = await getSeries({ source: 'tmdb/source', id: 'abc/123' });

  expect(result.id).toBe('abc/123');
  expect(result.rating).toBeNull();
  expect(fetchMock).toHaveBeenCalledWith(
    'http://localhost:8000/api/series/tmdb%2Fsource/abc%2F123',
    expect.objectContaining({
      headers: { Accept: 'application/json' },
    }),
  );
});

test('no llama endpoints no aprobados en modo real', async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  const { searchSeries, getPopularSeries } = await loadRealServices();

  await expect(searchSeries('misterio')).rejects.toMatchObject({
    code: 'ENDPOINT_PENDING_APPROVAL',
  });
  await expect(getPopularSeries(null)).rejects.toMatchObject({
    code: 'ENDPOINT_PENDING_APPROVAL',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('busca series y consulta apps para el país seleccionado', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ results: [] }), { status: 200 }),
    )
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          regions: [
            { code: 'CO', name: 'Colombia' },
            { code: 'MX', name: 'México' },
          ],
        }),
        { status: 200 },
      ),
    )
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          region: 'MX',
          providers: ['Max'],
          link: 'https://www.themoviedb.org/tv/123/watch',
        }),
        { status: 200 },
      ),
    );
  vi.stubGlobal('fetch', fetchMock);
  const { searchSeries, getWatchProviders, getWatchRegions } =
    await loadRealServices(true);

  await searchSeries('drama');
  const regions = await getWatchRegions();
  const providers = await getWatchProviders(
    { source: 'tmdb', id: '123' },
    'MX',
  );

  expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
    'http://localhost:8000/api/series/search?q=drama&limit=8',
  );
  expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
    'http://localhost:8000/api/watch-regions',
  );
  expect(String(fetchMock.mock.calls[2]?.[0])).toBe(
    'http://localhost:8000/api/series/tmdb/123/watch-providers?region=MX',
  );
  expect(regions.map(({ code }) => code)).toEqual(['CO', 'MX']);
  expect(providers).toMatchObject({
    region: 'MX',
    providers: ['Max'],
  });
});
