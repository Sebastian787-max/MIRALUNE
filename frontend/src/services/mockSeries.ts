/**
 * Datos SIMULADOS para desarrollar sin backend (VITE_USE_MOCK_API).
 * Los títulos son ficticios a propósito, para que no se confundan con series reales
 * (CONSTITUTION.md §5.4). La interfaz muestra un aviso de modo demostración.
 */
import {
  ApiError,
  type Genre,
  type Recommendation,
  type RecommendationRequest,
  type RecommendationResponse,
  type Series,
  type SeriesRef,
  type WatchRegion,
} from './seriesService';
import {
  diversifyByGenre,
  INITIAL_RECOMMENDATION_LIMIT,
  rankSeriesSearch,
  rankSimilarSeries,
} from './recommendationUtils';

const MOCK_LATENCY_MS = 250;
const SOURCE = 'demo';
const SEARCH_LIMIT = 8;

const GENRES: Genre[] = [
  { id: 1, name: 'Drama' },
  { id: 2, name: 'Ciencia ficción' },
  { id: 3, name: 'Comedia' },
  { id: 4, name: 'Misterio' },
  { id: 5, name: 'Fantasía' },
  { id: 6, name: 'Crimen' },
  { id: 7, name: 'Animación' },
  { id: 8, name: 'Documental' },
];

const WATCH_REGIONS: WatchRegion[] = [
  { code: 'AR', name: 'Argentina' },
  { code: 'CL', name: 'Chile' },
  { code: 'CO', name: 'Colombia' },
  { code: 'ES', name: 'España' },
  { code: 'MX', name: 'México' },
  { code: 'PE', name: 'Perú' },
  { code: 'US', name: 'Estados Unidos' },
];

type MockSeries = Series & { popularity: number };

const SERIES: MockSeries[] = [
  {
    id: '1',
    title: 'Órbita Silenciosa',
    firstAirDate: '2021-03-12',
    genres: ['Ciencia ficción', 'Drama'],
    rating: 8.4,
    popularity: 95,
    synopsis:
      'La tripulación de una estación varada pierde contacto con la Tierra y debe decidir en quién confiar.',
  },
  {
    id: '2',
    title: 'La Casa de los Faroles',
    firstAirDate: '2019-10-04',
    genres: ['Misterio', 'Drama'],
    rating: 7.9,
    popularity: 70,
    synopsis:
      'Una familia hereda una casa costera donde cada farol guarda un secreto del pueblo.',
  },
  {
    id: '3',
    title: 'Turno de Noche',
    firstAirDate: '2022-01-20',
    genres: ['Comedia'],
    rating: 7.2,
    popularity: 64,
    synopsis:
      'Los empleados del único hotel abierto 24 horas sobreviven a huéspedes imposibles.',
  },
  {
    id: '4',
    title: 'Crónicas del Puerto Gris',
    firstAirDate: '2018-06-15',
    genres: ['Crimen', 'Drama'],
    rating: 8.1,
    popularity: 82,
    synopsis:
      'Una inspectora vuelve a su ciudad natal para investigar una red de contrabando.',
  },
  {
    id: '5',
    title: 'Jardines de Neón',
    firstAirDate: '2023-09-08',
    genres: ['Ciencia ficción', 'Misterio'],
    rating: 8.7,
    popularity: 99,
    synopsis:
      'En una megaciudad vertical, una botánica descubre plantas que recuerdan a sus dueños.',
  },
  {
    id: '6',
    title: 'El Último Cartógrafo',
    firstAirDate: '2020-02-28',
    genres: ['Fantasía', 'Drama'],
    rating: 8.0,
    popularity: 75,
    synopsis:
      'Un aprendiz hereda mapas que cambian cada vez que alguien miente.',
  },
  {
    id: '7',
    title: 'Pequeños Astronautas',
    firstAirDate: '2017-11-02',
    genres: ['Animación', 'Comedia'],
    rating: 7.6,
    popularity: 58,
    synopsis:
      'Tres amigos convierten el patio de la escuela en una agencia espacial.',
  },
  {
    id: '8',
    title: 'Mareas del Sur',
    firstAirDate: '2024-04-19',
    genres: ['Drama'],
    rating: 7.4,
    popularity: 61,
    synopsis:
      'Dos hermanas enfrentadas deben salvar el negocio pesquero familiar.',
  },
  {
    id: '9',
    title: 'Código Lunar',
    firstAirDate: '2025-05-30',
    genres: ['Ciencia ficción', 'Crimen'],
    rating: 8.2,
    popularity: 90,
    synopsis:
      'Un hackeo a la primera base lunar comercial destapa una conspiración en la Tierra.',
  },
  {
    id: '10',
    title: 'Sombras en el Archivo',
    firstAirDate: '2021-08-13',
    genres: ['Misterio', 'Crimen'],
    rating: 7.8,
    popularity: 66,
    synopsis:
      'Una archivista encuentra expedientes de crímenes que aún no han ocurrido.',
  },
  {
    id: '11',
    title: 'Reino de Ceniza',
    firstAirDate: '2022-11-11',
    genres: ['Fantasía'],
    rating: 8.5,
    popularity: 93,
    synopsis:
      'Tras la erupción que dividió el reino, una heredera sin magia busca la paz.',
  },
  {
    id: '12',
    title: 'Vecinos en Apuros',
    firstAirDate: '2018-01-26',
    genres: ['Comedia'],
    rating: 6.9,
    popularity: 50,
    synopsis:
      'Un edificio entero se organiza para ocultarle al casero una mascota gigante.',
  },
  {
    id: '13',
    title: 'Océanos Desconocidos',
    firstAirDate: '2019-07-07',
    genres: ['Documental'],
    rating: 8.3,
    popularity: 55,
    synopsis:
      'Un recorrido por las criaturas de las fosas más profundas del planeta.',
  },
  {
    id: '14',
    title: 'La Brújula Rota',
    firstAirDate: '2023-02-03',
    genres: ['Fantasía', 'Misterio'],
    rating: 7.7,
    popularity: 68,
    synopsis:
      'Una brújula que apunta a lo que más temes guía a un grupo de exploradores.',
  },
  // Sin valoración ni sinopsis: permite revisar cómo se muestran los campos opcionales ausentes.
  {
    id: '15',
    title: 'Estación Aurora',
    firstAirDate: '2020-10-23',
    genres: ['Ciencia ficción'],
    rating: null,
    popularity: 47,
  },
  {
    id: '16',
    title: 'Detrás de la Cámara',
    firstAirDate: '2024-12-06',
    genres: ['Documental', 'Comedia'],
    rating: 7.1,
    popularity: 44,
    synopsis:
      'Los equipos técnicos cuentan los rodajes más caóticos de la televisión.',
  },
  {
    id: '17',
    title: 'Ecos de Kioto',
    originalTitle: '京都のこだま',
    firstAirDate: '2024-02-16',
    genres: ['Animación', 'Fantasía'],
    rating: 8.6,
    popularity: 88,
    synopsis:
      'Un aprendiz de alquimista encuentra espíritus ligados a un antiguo manga.',
  },
  {
    id: '18',
    title: 'Lluvia de Cometas',
    originalTitle: '彗星の雨',
    firstAirDate: '2023-08-11',
    genres: ['Animación', 'Drama'],
    rating: 8.2,
    popularity: 79,
    synopsis:
      'Un grupo de estudiantes protege una ciudad durante una lluvia sobrenatural.',
  },
  {
    id: '19',
    title: 'Servicio de Medianoche',
    firstAirDate: '2025-01-10',
    genres: ['Drama', 'Comedia'],
    rating: 7.9,
    popularity: 72,
    synopsis:
      'Un chef joven sirve sándwiches mientras intenta salvar el restaurante familiar.',
  },
].map((series) => ({ ...series, source: SOURCE }));

/** Simula la latencia de red y respeta la cancelación como lo haría fetch. */
function delay(signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Solicitud cancelada', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, MOCK_LATENCY_MS);
    if (signal?.aborted) abort();
    else signal?.addEventListener('abort', abort, { once: true });
  });
}

const byPopularity = (a: MockSeries, b: MockSeries) =>
  b.popularity - a.popularity;

function findSeries(ref: SeriesRef): MockSeries {
  const series = SERIES.find(
    (item) => item.source === ref.source && item.id === ref.id,
  );
  if (!series) throw new ApiError('No encontramos esa serie.', 'not_found');
  return series;
}

export const mockSeriesApi = {
  async requestRecommendations(
    payload: RecommendationRequest,
    signal?: AbortSignal,
  ): Promise<RecommendationResponse> {
    await delay(signal);
    const recommendations = diversifyByGenre(
      [...SERIES].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
      INITIAL_RECOMMENDATION_LIMIT,
    ).map((series) => ({
      series,
      reason: 'Valoración alta en el catálogo de demostración',
    }));
    return {
      type: 'recommendations',
      message: 'Estas series coinciden con tu consulta de demostración.',
      preferences: payload.preferences ?? {
        genres: [],
        excludedGenres: [],
        minYear: null,
        maxYear: null,
        description: payload.message,
      },
      recommendations,
    };
  },

  async searchSeries(text: string, signal?: AbortSignal): Promise<Series[]> {
    await delay(signal);
    return rankSeriesSearch(SERIES, text, SEARCH_LIMIT);
  },

  async getSeries(ref: SeriesRef, signal?: AbortSignal): Promise<Series> {
    await delay(signal);
    return findSeries(ref);
  },

  async getRecommendations(
    seed: SeriesRef | null,
    signal?: AbortSignal,
  ): Promise<Recommendation[]> {
    await delay(signal);
    if (!seed) {
      return diversifyByGenre(
        [...SERIES].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
        INITIAL_RECOMMENDATION_LIMIT,
      ).map((series) => ({
        series,
        reason: 'Valoración alta en el catálogo de demostración',
      }));
    }
    const base = findSeries(seed);
    return rankSimilarSeries(SERIES, base, INITIAL_RECOMMENDATION_LIMIT).map(
      (series) => ({
        series,
        reason: `Comparte contexto o géneros con ${base.title}.`,
      }),
    );
  },

  async getPopularSeries(
    genreId: number | null,
    signal?: AbortSignal,
  ): Promise<Series[]> {
    await delay(signal);
    const genreName = GENRES.find((genre) => genre.id === genreId)?.name;
    return SERIES.filter(
      (series) => !genreName || series.genres.includes(genreName),
    ).sort(byPopularity);
  },

  async getGenres(signal?: AbortSignal): Promise<Genre[]> {
    await delay(signal);
    return GENRES;
  },

  async getWatchRegions(signal?: AbortSignal): Promise<WatchRegion[]> {
    await delay(signal);
    return WATCH_REGIONS;
  },
};
