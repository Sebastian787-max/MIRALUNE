export const INITIAL_RECOMMENDATION_LIMIT = 12;

export function diversifyByGenre<T extends { genres: string[] }>(
  series: readonly T[],
  limit: number,
): T[] {
  const remaining = [...series];
  const selected: T[] = [];
  const representedGenres = new Set<string>();

  while (remaining.length > 0 && selected.length < limit) {
    const nextIndex = remaining.findIndex((item) =>
      item.genres.some((genre) => !representedGenres.has(genre)),
    );
    const [next] = remaining.splice(nextIndex < 0 ? 0 : nextIndex, 1);
    if (!next) break;
    selected.push(next);
    next.genres.forEach((genre) => representedGenres.add(genre));
  }

  return selected;
}
