export type AmbientMood = 'default' | 'accion' | 'terror' | 'romance' | 'scifi';

export const INTRO_EFFECTS = {
  influenceRadius: 145,
  attachedStarsDesktop: 20,
  attachedStarsMobile: 15,
  trailHistoryLength: 32,
  trailWidth: 18,
  trailFadeMs: 480,
  ribbonParticlesDesktop: 24,
  ribbonParticlesMobile: 12,
  ribbonParticleIntervalMs: 95,
  ribbonParticleLifetimeMs: 760,
  starReleaseAtMs: 3_400,
  starReleaseSpeedMin: 42,
  starReleaseSpeedMax: 92,
  starReleaseInfluenceFadeMs: 480,
  chargeDurationMs: 1_200,
  landingAtMs: 4_800,
  landingRingDurationMs: 820,
  chromaticAberrationMs: 300,
  shakeDurationMs: 300,
  maxShakePx: 6,
};

export const CARD_EFFECTS = {
  perspective: 900,
  maxTiltDegrees: 14,
  pointerSmoothing: 0.18,
  hoverScale: 1.018,
};

export const STARFIELD_EFFECTS = {
  colors: ['#ffffff', '#e2d6ff', '#cbbcff', '#a994ff'] as const,
  desktopDensity: 0.000117,
  desktopMinStars: 72,
  desktopMaxStars: 180,
  mobileStars: 50,
  mobileMinStars: 24,
  mobileBreakpoint: 720,
  maxDevicePixelRatio: 2,
  fourPointStarChance: 0.06,
  slowFrameThresholdMs: 42,
  slowFrameReductionCount: 18,
  moodTransitionMs: 600,
};

export const SHOOTING_STAR_EFFECTS = {
  minIntervalMs: 2_000,
  maxIntervalMs: 6_000,
  maxActive: 3,
  minSpeed: 380,
  maxSpeed: 660,
  minTail: 90,
  maxTail: 175,
};

export const MOOD_CONFIG: Record<
  AmbientMood,
  {
    wash: string;
    fog: string;
    scanline: string;
    starDensity: number;
    drift: number;
    twinkle: number;
    shootingInterval: number;
    shootingSpeed: number;
    shootingTail: number;
  }
> = {
  default: {
    wash: 'rgb(9 7 30 / 0%)',
    fog: 'rgb(118 84 238 / 0%)',
    scanline: 'rgb(139 240 255 / 0%)',
    starDensity: 1,
    drift: 1,
    twinkle: 1,
    shootingInterval: 1,
    shootingSpeed: 1,
    shootingTail: 1,
  },
  accion: {
    wash: 'rgb(255 148 72 / 10%)',
    fog: 'rgb(255 175 106 / 6%)',
    scanline: 'rgb(139 240 255 / 0%)',
    starDensity: 1,
    drift: 1.18,
    twinkle: 1.08,
    shootingInterval: 0.52,
    shootingSpeed: 1.55,
    shootingTail: 1.12,
  },
  terror: {
    wash: 'rgb(4 3 14 / 42%)',
    fog: 'rgb(91 77 132 / 16%)',
    scanline: 'rgb(139 240 255 / 0%)',
    starDensity: 0.62,
    drift: 0.62,
    twinkle: 1.8,
    shootingInterval: 1.25,
    shootingSpeed: 0.78,
    shootingTail: 0.9,
  },
  romance: {
    wash: 'rgb(240 128 190 / 11%)',
    fog: 'rgb(240 128 190 / 7%)',
    scanline: 'rgb(139 240 255 / 0%)',
    starDensity: 1,
    drift: 0.68,
    twinkle: 0.78,
    shootingInterval: 1,
    shootingSpeed: 0.9,
    shootingTail: 1.05,
  },
  scifi: {
    wash: 'rgb(62 224 255 / 11%)',
    fog: 'rgb(62 224 255 / 9%)',
    scanline: 'rgb(139 240 255 / 12%)',
    starDensity: 0.95,
    drift: 1.05,
    twinkle: 1,
    shootingInterval: 0.78,
    shootingSpeed: 1.08,
    shootingTail: 1.72,
  },
};

const GENRE_MOODS: Record<string, AmbientMood> = {
  accion: 'accion',
  action: 'accion',
  aventura: 'accion',
  adventure: 'accion',
  terror: 'terror',
  horror: 'terror',
  romance: 'romance',
  romantico: 'romance',
  cienciaficcion: 'scifi',
  scifi: 'scifi',
  sciencefiction: 'scifi',
};

function normalizeGenre(genre: string) {
  return genre
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[\s_-]/g, '');
}

export function getMoodForGenres(genres: string[]): AmbientMood {
  for (const genre of genres) {
    const mood = GENRE_MOODS[normalizeGenre(genre)];
    if (mood) return mood;
  }
  return 'default';
}
