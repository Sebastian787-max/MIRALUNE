import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const defaultPreferences = {
  genres: [],
  excludedGenres: [],
  minYear: null,
  maxYear: null,
  description: null,
};

async function loadRealServices() {
  vi.stubEnv('VITE_USE_MOCK_API', 'false');
  vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');
  vi.stubEnv('VITE_ENABLE_UNAPPROVED_ENDPOINTS', 'false');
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
      );
    vi.stubGlobal('fetch', fetchMock);
    const { getRecommendations } = await loadRealServices();

    const result = await getRecommendations({ source: 'tmdb', id: 'seed' });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)),
    ).toMatchObject({
      message: 'Recomiéndame series parecidas a «Serie base».',
      preferences: { genres: ['Drama'] },
    });
    expect(result.map(({ series }) => series.id)).toEqual(['other']);
  });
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
