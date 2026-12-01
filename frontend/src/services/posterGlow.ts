import type { Series } from './seriesService';

export interface PosterGlowColors {
  first: string;
  second: string;
}

export const DEFAULT_POSTER_GLOW: PosterGlowColors = {
  first: '#7654ee',
  second: '#cbbcff',
};

const SAMPLE_SIZE = 32;
const MIN_SATURATION = 0.22;
const MIN_LUMINANCE = 0.09;
const MAX_LUMINANCE = 0.86;
const COLOR_CACHE = new Map<string, Promise<PosterGlowColors>>();

function toHex(red: number, green: number, blue: number) {
  return `#${[red, green, blue]
    .map((channel) => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`;
}

function colorIsUsable(red: number, green: number, blue: number) {
  const maximum = Math.max(red, green, blue);
  const minimum = Math.min(red, green, blue);
  const luminance = (red * 0.2126 + green * 0.7152 + blue * 0.0722) / 255;
  const saturation = maximum === 0 ? 0 : (maximum - minimum) / maximum;
  return (
    saturation >= MIN_SATURATION &&
    luminance >= MIN_LUMINANCE &&
    luminance <= MAX_LUMINANCE
  );
}

function extractColors(image: HTMLImageElement): PosterGlowColors {
  const canvas = document.createElement('canvas');
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return DEFAULT_POSTER_GLOW;

  context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
  const pixels = context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data;
  const buckets = new Map<
    string,
    { red: number; green: number; blue: number; count: number }
  >();

  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] < 180) continue;
    const red = pixels[index];
    const green = pixels[index + 1];
    const blue = pixels[index + 2];
    if (!colorIsUsable(red, green, blue)) continue;

    const bucket = [red, green, blue].map((channel) =>
      Math.round(channel / 32),
    );
    const key = bucket.join(':');
    const existing = buckets.get(key);
    if (existing) existing.count += 1;
    else buckets.set(key, { red, green, blue, count: 1 });
  }

  const candidates = [...buckets.values()].sort(
    (first, second) => second.count - first.count,
  );
  const first = candidates[0];
  if (!first) return DEFAULT_POSTER_GLOW;

  const second = candidates.find(
    (color) =>
      Math.hypot(
        color.red - first.red,
        color.green - first.green,
        color.blue - first.blue,
      ) > 72,
  );

  return {
    first: toHex(first.red, first.green, first.blue),
    second: second
      ? toHex(second.red, second.green, second.blue)
      : DEFAULT_POSTER_GLOW.second,
  };
}

function loadPosterColors(posterUrl: string): Promise<PosterGlowColors> {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      try {
        resolve(extractColors(image));
      } catch (error) {
        console.warn('No se pudieron extraer los colores del póster.', error);
        resolve(DEFAULT_POSTER_GLOW);
      }
    };
    image.onerror = () => resolve(DEFAULT_POSTER_GLOW);
    image.src = posterUrl;
  });
}

export function getPosterGlowColors(
  series: Pick<Series, 'id' | 'source' | 'posterUrl'>,
): Promise<PosterGlowColors> {
  if (!series.posterUrl) return Promise.resolve(DEFAULT_POSTER_GLOW);

  const cacheKey = `${series.source}:${series.id}`;
  let colors = COLOR_CACHE.get(cacheKey);
  if (!colors) {
    colors = loadPosterColors(series.posterUrl);
    COLOR_CACHE.set(cacheKey, colors);
  }
  return colors;
}
