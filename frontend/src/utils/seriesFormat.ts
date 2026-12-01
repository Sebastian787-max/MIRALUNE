import type { Rating } from '../services/seriesService';

/** «2021-03-12» → «2021». */
export const getReleaseYear = (firstAirDate: string) =>
  firstAirDate.slice(0, 4);

/** Valoración con su escala, p. ej. «8.4/10». */
export const formatRating = (rating: Rating) =>
  `${rating.value.toFixed(1)}/${rating.scale}`;
