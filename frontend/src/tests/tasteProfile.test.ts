import { describe, expect, test } from 'vitest';
import {
  mapTasteAnswersToProfile,
  mergeRecommendationProfile,
  type TasteProfile,
} from '../features/recommendations/tasteProfile';
import type { Genre, Series } from '../services/seriesService';

const genres: Genre[] = [
  { id: 1, name: 'Acción & Aventura' },
  { id: 2, name: 'Drama' },
  { id: 3, name: 'Misterio' },
  { id: 4, name: 'Crimen' },
];

const saved: TasteProfile = {
  genres: [2],
  era: 'decade',
  length: 'short',
  pace: 'balanced',
  tone: ['Emotivo'],
  seedSeries: [{ source: 'tmdb', id: 'base' }],
  skipped: false,
};

function series(
  id: string,
  title: string,
  names: string[],
  year = 2024,
): Series {
  return {
    id,
    source: 'tmdb',
    title,
    firstAirDate: `${year}-01-01`,
    genres: names,
  };
}

describe('mapeo del cuestionario', () => {
  test('traduce categorías y conserva semilla estructurada', () => {
    const result = mapTasteAnswersToProfile(
      {
        genres: ['Acción', 'Misterio/Crimen', 'Drama'],
        era: 'recent',
        length: 'long',
        pace: 'fast',
        tone: ['Oscuro e intenso'],
        seedSeries: [{ source: 'tmdb', id: '123' }],
      },
      genres,
    );

    expect(result.genres).toEqual([1, 2, 3, 4]);
    expect(result.era).toBe('recent');
    expect(result.length).toBe('long');
    expect(result.seedSeries).toEqual([{ source: 'tmdb', id: '123' }]);
  });
});

describe('mezcla con señales de sesión', () => {
  test('la interacción reciente pesa más y limita a cinco', () => {
    const interactions = [
      series('1', 'Drama viejo', ['Drama']),
      series('2', 'Misterio', ['Misterio']),
      series('3', 'Crimen', ['Crimen']),
      series('4', 'Acción', ['Acción & Aventura']),
      series('5', 'Drama reciente', ['Drama']),
      series('6', 'Misterio reciente', ['Misterio']),
    ].map((item, index) => ({
      series: item,
      reason: index % 2 ? ('search' as const) : ('selection' as const),
      at: index,
    }));

    const result = mergeRecommendationProfile(
      saved,
      interactions,
      genres,
      2026,
    );

    expect(result.genres.slice(0, 4)).toEqual([3, 2, 1, 4]);
    expect(result.seedSeries.map((item) => item.id)).toEqual([
      'base',
      '2',
      '3',
      '4',
      '5',
      '6',
    ]);
    expect(result.subtitle).toBe('Porque buscaste Misterio reciente');
    expect(result.minYear).toBe(2021);
    expect(result.maxYear).toBe(2026);
  });

  test('clásicos nunca salen antes de 2017', () => {
    const classic: TasteProfile = { ...saved, era: 'classic' };
    const result = mergeRecommendationProfile(classic, [], genres, 2026);

    expect(result.minYear).toBe(2017);
    expect(result.maxYear).toBe(2023);
  });
});
