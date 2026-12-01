/** «2021-03-12» → «2021». */
export const getReleaseYear = (firstAirDate: string) =>
  firstAirDate.slice(0, 4);

/** Valoración sobre 10, p. ej. «8.4/10». */
export const formatRating = (rating: number) => `${rating.toFixed(1)}/10`;
