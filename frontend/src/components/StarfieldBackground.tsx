import { useEffect, useRef, type CSSProperties } from 'react';
import {
  INTRO_EFFECTS,
  MOOD_CONFIG,
  SHOOTING_STAR_EFFECTS,
  STARFIELD_EFFECTS,
} from '../config/visualEffects';
import { useAmbientMood } from '../context/AmbientMoodContext';
import { prefersReducedMotion } from '../utils/motion';
import styles from './StarfieldBackground.module.css';

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  phase: number;
  twinkleSpeed: number;
  driftX: number;
  driftY: number;
  color: (typeof STARFIELD_EFFECTS.colors)[number];
  fourPoint: boolean;
  influence: number;
  attached: boolean;
  orbitAngle: number;
  orbitSpeed: number;
  orbitRadius: number;
  followDelayMs: number;
  releaseAge: number;
  releaseVelocityX: number;
  releaseVelocityY: number;
}

interface ShootingStar {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  length: number;
  age: number;
  lifetime: number;
}

interface TrailPoint {
  x: number;
  y: number;
  time: number;
}

interface RibbonParticle {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  age: number;
  lifetime: number;
  active: boolean;
}

interface MoodMotion {
  starDensity: number;
  drift: number;
  twinkle: number;
  shootingInterval: number;
  shootingSpeed: number;
  shootingTail: number;
}

type MoodLayerStyle = CSSProperties & {
  '--mood-wash': string;
  '--fog-wash': string;
  '--scanline-color': string;
};

const randomBetween = (minimum: number, maximum: number) =>
  minimum + Math.random() * (maximum - minimum);
const clamp = (value: number, minimum: number, maximum: number) =>
  Math.max(minimum, Math.min(maximum, value));

function createStar(width: number, height: number): Star {
  const size = randomBetween(0.55, 1.4);
  const drift = randomBetween(0.25, 0.75) + size * 0.45;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    size,
    alpha: randomBetween(0.34, 0.82),
    phase: Math.random() * Math.PI * 2,
    twinkleSpeed: randomBetween(0.35, 1.05),
    driftX: randomBetween(-drift, drift),
    driftY: randomBetween(-drift, drift),
    color:
      STARFIELD_EFFECTS.colors[
        Math.floor(Math.random() * STARFIELD_EFFECTS.colors.length)
      ],
    fourPoint: Math.random() < STARFIELD_EFFECTS.fourPointStarChance,
    influence: 0,
    attached: false,
    orbitAngle: Math.random() * Math.PI * 2,
    orbitSpeed: randomBetween(-0.9, 0.9),
    orbitRadius: randomBetween(10, 34),
    followDelayMs: randomBetween(70, 260),
    releaseAge: 1,
    releaseVelocityX: 0,
    releaseVelocityY: 0,
  };
}

function createShootingStar(
  width: number,
  height: number,
  mood: MoodMotion,
): ShootingStar {
  const direction = Math.random() < 0.5 ? -1 : 1;
  const angle = randomBetween(0.32, 0.78);
  const speed =
    randomBetween(
      SHOOTING_STAR_EFFECTS.minSpeed,
      SHOOTING_STAR_EFFECTS.maxSpeed,
    ) * mood.shootingSpeed;

  return {
    x:
      Math.random() < 0.55
        ? randomBetween(0, width)
        : direction > 0
          ? -16
          : width + 16,
    y: Math.random() < 0.55 ? -16 : randomBetween(0, height * 0.68),
    velocityX: direction * Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed,
    length:
      randomBetween(
        SHOOTING_STAR_EFFECTS.minTail,
        SHOOTING_STAR_EFFECTS.maxTail,
      ) * mood.shootingTail,
    age: 0,
    lifetime: randomBetween(0.9, 1.5),
  };
}

function targetStarCount(width: number, height: number) {
  if (width <= STARFIELD_EFFECTS.mobileBreakpoint) {
    return STARFIELD_EFFECTS.mobileStars;
  }
  return Math.min(
    STARFIELD_EFFECTS.desktopMaxStars,
    Math.max(
      STARFIELD_EFFECTS.desktopMinStars,
      Math.round(width * height * STARFIELD_EFFECTS.desktopDensity),
    ),
  );
}

function interpolateMood(
  current: MoodMotion,
  target: MoodMotion,
  amount: number,
) {
  return {
    starDensity:
      current.starDensity + (target.starDensity - current.starDensity) * amount,
    drift: current.drift + (target.drift - current.drift) * amount,
    twinkle: current.twinkle + (target.twinkle - current.twinkle) * amount,
    shootingInterval:
      current.shootingInterval +
      (target.shootingInterval - current.shootingInterval) * amount,
    shootingSpeed:
      current.shootingSpeed +
      (target.shootingSpeed - current.shootingSpeed) * amount,
    shootingTail:
      current.shootingTail +
      (target.shootingTail - current.shootingTail) * amount,
  };
}

function initialMoodMotion(): MoodMotion {
  const { default: defaultMood } = MOOD_CONFIG;
  return {
    starDensity: defaultMood.starDensity,
    drift: defaultMood.drift,
    twinkle: defaultMood.twinkle,
    shootingInterval: defaultMood.shootingInterval,
    shootingSpeed: defaultMood.shootingSpeed,
    shootingTail: defaultMood.shootingTail,
  };
}

export function StarfieldBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotionRef = useRef(false);
  const redrawRef = useRef<(() => void) | null>(null);
  const moodTargetRef = useRef<MoodMotion>(initialMoodMotion());
  const { mood } = useAmbientMood();
  const moodConfig = MOOD_CONFIG[mood];

  const moodStyle = {
    '--mood-wash': moodConfig.wash,
    '--fog-wash': moodConfig.fog,
    '--scanline-color': moodConfig.scanline,
  } as MoodLayerStyle;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let stars: Star[] = [];
    const shootingStars: ShootingStar[] = [];
    let animationFrame: number | null = null;
    let previousFrameTime = 0;
    let nextShootingStarTime = 0;
    let slowFrameCount = 0;
    let performanceStarLimit = STARFIELD_EFFECTS.desktopMaxStars;
    let moodMotion = initialMoodMotion();
    let reducedMotion = prefersReducedMotion();
    let introStartTime: number | null = null;
    let introReleased = false;
    let activeIntroElapsed = -1;
    let activeMoonX = 0;
    let activeMoonY = 0;
    let moonVelocityX = 0;
    let moonVelocityY = 0;
    let previousMoonX = 0;
    let previousMoonY = 0;
    let previousMoonTime = 0;
    let hasMoonPosition = false;
    let landingStartTime: number | null = null;
    let landingShakeUntil = 0;
    let shakeIsActive = false;
    let trailCursor = 0;
    let trailPointCount = 0;
    let particleCursor = 0;
    let nextParticleTime = 0;
    const trailPoints: TrailPoint[] = Array.from(
      { length: INTRO_EFFECTS.trailHistoryLength },
      () => ({ x: 0, y: 0, time: 0 }),
    );
    const ribbonParticles: RibbonParticle[] = Array.from(
      { length: INTRO_EFFECTS.ribbonParticlesDesktop },
      () => ({
        x: 0,
        y: 0,
        velocityX: 0,
        velocityY: 0,
        age: 0,
        lifetime: 0,
        active: false,
      }),
    );
    const ribbonLeftEdge = Array.from(
      { length: INTRO_EFFECTS.trailHistoryLength },
      () => ({ x: 0, y: 0 }),
    );
    const ribbonRightEdge = Array.from(
      { length: INTRO_EFFECTS.trailHistoryLength },
      () => ({ x: 0, y: 0 }),
    );
    const root = document.documentElement;
    const introMoon = document.querySelector<HTMLElement>('[data-intro-moon]');
    const introSection =
      introMoon?.closest<HTMLElement>('[data-intro-active]') ?? null;
    const previousShakeX = root.style.getPropertyValue('--intro-shake-x');
    const previousShakeY = root.style.getPropertyValue('--intro-shake-y');
    const previousShakeAttribute = root.getAttribute('data-landing-shake');
    const motionPreference = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    reducedMotionRef.current = reducedMotion;

    const getOldestTrailIndex = () =>
      (trailCursor - trailPointCount + trailPoints.length) % trailPoints.length;

    const addTrailPoint = (x: number, y: number, time: number) => {
      const previousIndex =
        (trailCursor - 1 + trailPoints.length) % trailPoints.length;
      const previous = trailPoints[previousIndex];
      if (
        trailPointCount > 0 &&
        Math.hypot(previous.x - x, previous.y - y) < 1.5
      ) {
        previous.x = x;
        previous.y = y;
        previous.time = time;
        return;
      }

      const point = trailPoints[trailCursor];
      point.x = x;
      point.y = y;
      point.time = time;
      trailCursor = (trailCursor + 1) % trailPoints.length;
      trailPointCount = Math.min(trailPointCount + 1, trailPoints.length);
    };

    const delayedMoonPoint = (time: number, delayMs: number) => {
      if (trailPointCount === 0) return null;
      const targetTime = time - delayMs;
      const oldestIndex = getOldestTrailIndex();
      for (let offset = trailPointCount - 1; offset >= 0; offset -= 1) {
        const index = (oldestIndex + offset) % trailPoints.length;
        const point = trailPoints[index];
        if (point.time <= targetTime) return point;
      }
      return trailPoints[oldestIndex];
    };

    const setScreenShake = (time: number) => {
      if (landingStartTime === null || time >= landingShakeUntil) {
        if (shakeIsActive) {
          shakeIsActive = false;
          root.removeAttribute('data-landing-shake');
          root.style.setProperty('--intro-shake-x', '0px');
          root.style.setProperty('--intro-shake-y', '0px');
        }
        return;
      }

      const progress = clamp(
        (time - landingStartTime) / INTRO_EFFECTS.shakeDurationMs,
        0,
        1,
      );
      const envelope = (1 - progress) ** 2;
      const phase = progress * Math.PI * 8;
      const x = Math.sin(phase) * INTRO_EFFECTS.maxShakePx * envelope;
      const y =
        Math.cos(phase * 0.82) * INTRO_EFFECTS.maxShakePx * 0.42 * envelope;
      root.style.setProperty('--intro-shake-x', `${x.toFixed(2)}px`);
      root.style.setProperty('--intro-shake-y', `${y.toFixed(2)}px`);
      if (!shakeIsActive) {
        shakeIsActive = true;
        root.setAttribute('data-landing-shake', 'true');
      }
    };

    const releaseAttachedStars = (x: number, y: number) => {
      for (const star of stars) {
        if (!star.attached) continue;
        star.attached = false;
        star.releaseAge = 0;
        const angle =
          Math.hypot(star.x - x, star.y - y) > 1
            ? Math.atan2(star.y - y, star.x - x)
            : Math.random() * Math.PI * 2;
        const speed = randomBetween(
          INTRO_EFFECTS.starReleaseSpeedMin,
          INTRO_EFFECTS.starReleaseSpeedMax,
        );
        star.releaseVelocityX = Math.cos(angle) * speed + moonVelocityX * 0.06;
        star.releaseVelocityY = Math.sin(angle) * speed + moonVelocityY * 0.06;
      }
    };

    const updateIntroPosition = (time: number) => {
      hasMoonPosition = false;
      activeIntroElapsed = -1;
      if (reducedMotion) return;

      if (!introMoon?.isConnected || !introSection) {
        if (introStartTime !== null && !introReleased) {
          releaseAttachedStars(activeMoonX, activeMoonY);
        }
        introStartTime = null;
        introReleased = false;
        trailPointCount = 0;
        trailCursor = 0;
        return;
      }

      const bounds = introMoon.getBoundingClientRect();
      const x = bounds.left + bounds.width / 2;
      const y = bounds.top + bounds.height / 2;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;

      if (introStartTime === null) {
        introStartTime = time;
        introReleased = false;
        landingStartTime = null;
        trailPointCount = 0;
        trailCursor = 0;
        nextParticleTime = time;
        previousMoonTime = time;
      }

      activeIntroElapsed = time - introStartTime;
      activeMoonX = x;
      activeMoonY = y;
      hasMoonPosition = true;
      const elapsedSincePrevious = Math.max(1, time - previousMoonTime);
      moonVelocityX = clamp(
        ((x - previousMoonX) / elapsedSincePrevious) * 1000,
        -1_000,
        1_000,
      );
      moonVelocityY = clamp(
        ((y - previousMoonY) / elapsedSincePrevious) * 1000,
        -1_000,
        1_000,
      );
      previousMoonX = x;
      previousMoonY = y;
      previousMoonTime = time;

      const introIsActive = introSection.dataset.introActive === 'true';
      if (
        introIsActive &&
        activeIntroElapsed <= INTRO_EFFECTS.starReleaseAtMs
      ) {
        addTrailPoint(x, y, time);
        const particleLimit =
          width <= STARFIELD_EFFECTS.mobileBreakpoint
            ? INTRO_EFFECTS.ribbonParticlesMobile
            : INTRO_EFFECTS.ribbonParticlesDesktop;
        if (time >= nextParticleTime && particleLimit > 0) {
          const particle = ribbonParticles[particleCursor % particleLimit];
          particleCursor = (particleCursor + 1) % particleLimit;
          particle.x = x + randomBetween(-INTRO_EFFECTS.trailWidth / 2, 0);
          particle.y = y + randomBetween(-INTRO_EFFECTS.trailWidth / 2, 0);
          particle.velocityX = randomBetween(-28, 12);
          particle.velocityY = randomBetween(-20, 20);
          particle.age = 0;
          particle.lifetime = INTRO_EFFECTS.ribbonParticleLifetimeMs / 1000;
          particle.active = true;
          nextParticleTime = time + INTRO_EFFECTS.ribbonParticleIntervalMs;
        }
      }

      if (
        introIsActive &&
        activeIntroElapsed >= INTRO_EFFECTS.landingAtMs &&
        landingStartTime === null
      ) {
        landingStartTime = introStartTime + INTRO_EFFECTS.landingAtMs;
        landingShakeUntil = landingStartTime + INTRO_EFFECTS.shakeDurationMs;
      }

      if (
        !introReleased &&
        (activeIntroElapsed >= INTRO_EFFECTS.starReleaseAtMs || !introIsActive)
      ) {
        releaseAttachedStars(x, y);
        introReleased = true;
      }
    };

    const emitRibbon = (time: number) => {
      if (trailPointCount < 2) return;
      const oldestIndex = getOldestTrailIndex();
      const first = trailPoints[oldestIndex];
      const lastIndex =
        (trailCursor - 1 + trailPoints.length) % trailPoints.length;
      const last = trailPoints[lastIndex];
      const fade = clamp(
        1 - (time - last.time) / INTRO_EFFECTS.trailFadeMs,
        0,
        1,
      );
      if (fade <= 0) return;

      for (let offset = 0; offset < trailPointCount; offset += 1) {
        const index = (oldestIndex + offset) % trailPoints.length;
        const point = trailPoints[index];
        const previousOffset = Math.max(0, offset - 1);
        const nextOffset = Math.min(trailPointCount - 1, offset + 1);
        const previous =
          trailPoints[(oldestIndex + previousOffset) % trailPoints.length];
        const next =
          trailPoints[(oldestIndex + nextOffset) % trailPoints.length];
        const tangentX = next.x - previous.x;
        const tangentY = next.y - previous.y;
        const length = Math.max(1, Math.hypot(tangentX, tangentY));
        const progress = offset / Math.max(1, trailPointCount - 1);
        const halfWidth = INTRO_EFFECTS.trailWidth * 0.5 * progress ** 0.82;
        const normalX = -tangentY / length;
        const normalY = tangentX / length;
        ribbonLeftEdge[offset].x = point.x + normalX * halfWidth;
        ribbonLeftEdge[offset].y = point.y + normalY * halfWidth;
        ribbonRightEdge[offset].x = point.x - normalX * halfWidth;
        ribbonRightEdge[offset].y = point.y - normalY * halfWidth;
      }

      context.save();
      context.globalCompositeOperation = 'lighter';
      context.globalAlpha = fade;
      context.beginPath();
      context.moveTo(ribbonLeftEdge[0].x, ribbonLeftEdge[0].y);
      for (let index = 1; index < trailPointCount; index += 1) {
        context.lineTo(ribbonLeftEdge[index].x, ribbonLeftEdge[index].y);
      }
      for (let index = trailPointCount - 1; index >= 0; index -= 1) {
        context.lineTo(ribbonRightEdge[index].x, ribbonRightEdge[index].y);
      }
      context.closePath();

      const ribbon = context.createLinearGradient(
        first.x,
        first.y,
        last.x,
        last.y,
      );
      ribbon.addColorStop(0, 'rgba(118, 84, 238, 0)');
      ribbon.addColorStop(0.38, 'rgba(118, 84, 238, 0.48)');
      ribbon.addColorStop(1, 'rgba(226, 214, 255, 0.88)');
      context.fillStyle = ribbon;
      context.filter = 'blur(8px)';
      context.globalAlpha = fade * 0.72;
      context.fill();
      context.filter = 'none';
      context.globalAlpha = fade;
      context.fill();
      context.restore();
    };

    const drawLandingEffect = (time: number) => {
      if (landingStartTime === null) return;
      const elapsed = time - landingStartTime;
      const centerX = width / 2;
      const centerY = height / 2;
      context.save();
      context.globalCompositeOperation = 'lighter';

      const ringProgress = clamp(
        elapsed / INTRO_EFFECTS.landingRingDurationMs,
        0,
        1,
      );
      if (ringProgress < 1) {
        context.beginPath();
        context.arc(
          centerX,
          centerY,
          12 + ringProgress * Math.max(width, height) * 0.44,
          0,
          Math.PI * 2,
        );
        context.lineWidth = 2.5 * (1 - ringProgress);
        context.strokeStyle = `rgba(226, 214, 255, ${
          0.68 * (1 - ringProgress)
        })`;
        context.stroke();
      }

      if (elapsed < INTRO_EFFECTS.chromaticAberrationMs) {
        const closing = 1 - elapsed / INTRO_EFFECTS.chromaticAberrationMs;
        const offset = 5 * closing;
        const alpha = 0.2 * closing;
        context.fillStyle = `rgba(255, 82, 124, ${alpha})`;
        context.beginPath();
        context.arc(
          centerX - offset,
          centerY,
          20 + 20 * closing,
          0,
          Math.PI * 2,
        );
        context.fill();
        context.fillStyle = `rgba(89, 160, 255, ${alpha})`;
        context.beginPath();
        context.arc(
          centerX + offset,
          centerY,
          20 + 20 * closing,
          0,
          Math.PI * 2,
        );
        context.fill();

        const core = context.createRadialGradient(
          centerX,
          centerY,
          0,
          centerX,
          centerY,
          42 * closing,
        );
        core.addColorStop(0, `rgba(255, 255, 255, ${0.72 * closing})`);
        core.addColorStop(0.48, `rgba(226, 214, 255, ${0.42 * closing})`);
        core.addColorStop(1, 'rgba(118, 84, 238, 0)');
        context.fillStyle = core;
        context.beginPath();
        context.arc(centerX, centerY, 42 * closing, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    };

    const drawFourPointStar = (star: Star, size: number) => {
      context.beginPath();
      for (let point = 0; point < 8; point += 1) {
        const angle = (Math.PI * point) / 4;
        const radius = point % 2 === 0 ? size * 2.1 : size * 0.48;
        const x = star.x + Math.cos(angle) * radius;
        const y = star.y + Math.sin(angle) * radius;
        if (point === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.fill();
    };

    const drawScene = (isAnimated: boolean, time: number) => {
      context.clearRect(0, 0, width, height);
      for (const star of stars) {
        const wave = Math.sin(star.phase);
        const irregular = Math.sin(star.phase * 2.7 + star.x * 0.01) * 0.12;
        const twinkle = isAnimated
          ? 0.76 + wave * 0.18 * moodMotion.twinkle + irregular
          : 0.86;
        const size = star.size * (1 + star.influence * 1.2);
        context.globalAlpha = Math.min(
          1,
          star.alpha * (1 + star.influence * 0.52) * Math.max(0.28, twinkle),
        );
        context.fillStyle = star.color;
        if (star.fourPoint) {
          drawFourPointStar(star, size);
        } else {
          context.beginPath();
          context.arc(star.x, star.y, size, 0, Math.PI * 2);
          context.fill();
        }
      }

      context.globalAlpha = 1;
      if (isAnimated) {
        emitRibbon(time);
        context.save();
        context.globalCompositeOperation = 'lighter';
        for (const particle of ribbonParticles) {
          if (!particle.active) continue;
          const opacity = 1 - particle.age / particle.lifetime;
          context.globalAlpha = opacity * 0.72;
          context.fillStyle = '#e2d6ff';
          context.beginPath();
          context.arc(
            particle.x,
            particle.y,
            1.1 + opacity * 0.5,
            0,
            Math.PI * 2,
          );
          context.fill();
        }
        context.restore();

        for (const shootingStar of shootingStars) {
          const progress = shootingStar.age / shootingStar.lifetime;
          const opacity = Math.sin(progress * Math.PI) * 0.88;
          const velocityLength = Math.hypot(
            shootingStar.velocityX,
            shootingStar.velocityY,
          );
          const tailX =
            shootingStar.x -
            (shootingStar.velocityX / velocityLength) * shootingStar.length;
          const tailY =
            shootingStar.y -
            (shootingStar.velocityY / velocityLength) * shootingStar.length;
          const trail = context.createLinearGradient(
            shootingStar.x,
            shootingStar.y,
            tailX,
            tailY,
          );
          trail.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
          trail.addColorStop(0.28, `rgba(226, 214, 255, ${opacity * 0.72})`);
          trail.addColorStop(1, 'rgba(118, 84, 238, 0)');
          context.globalAlpha = 1;
          context.strokeStyle = trail;
          context.lineWidth = 1.5;
          context.beginPath();
          context.moveTo(shootingStar.x, shootingStar.y);
          context.lineTo(tailX, tailY);
          context.stroke();
          context.globalAlpha = opacity;
          context.fillStyle = '#ffffff';
          context.beginPath();
          context.arc(shootingStar.x, shootingStar.y, 1.4, 0, Math.PI * 2);
          context.fill();
        }

        drawLandingEffect(time);
      }
      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
      context.filter = 'none';
    };

    const resize = () => {
      const previousWidth = width;
      const previousHeight = height;
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        STARFIELD_EFFECTS.maxDevicePixelRatio,
      );
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      if (previousWidth > 0 && previousHeight > 0) {
        const scaleX = width / previousWidth;
        const scaleY = height / previousHeight;
        for (const star of stars) {
          star.x *= scaleX;
          star.y *= scaleY;
        }
        for (const shootingStar of shootingStars) {
          shootingStar.x *= scaleX;
          shootingStar.y *= scaleY;
        }
      }

      const count = Math.max(
        STARFIELD_EFFECTS.mobileMinStars,
        Math.round(targetStarCount(width, height) * moodMotion.starDensity),
      );
      performanceStarLimit = count;
      stars = stars.slice(0, count);
      while (stars.length < count) stars.push(createStar(width, height));
      if (reducedMotion) drawScene(false, performance.now());
    };

    const animate = (time: number) => {
      animationFrame = null;
      if (document.hidden || reducedMotion) return;

      const frameDuration =
        previousFrameTime === 0 ? 1000 / 60 : time - previousFrameTime;
      previousFrameTime = time;
      const deltaSeconds = Math.min(frameDuration / 1000, 0.05);
      const moodBlend =
        1 - Math.exp(-frameDuration / STARFIELD_EFFECTS.moodTransitionMs);
      moodMotion = interpolateMood(
        moodMotion,
        moodTargetRef.current,
        moodBlend,
      );
      slowFrameCount =
        frameDuration > STARFIELD_EFFECTS.slowFrameThresholdMs
          ? slowFrameCount + 1
          : Math.max(0, slowFrameCount - 1);

      const minimumCount =
        width <= STARFIELD_EFFECTS.mobileBreakpoint
          ? STARFIELD_EFFECTS.mobileMinStars
          : Math.min(
              STARFIELD_EFFECTS.desktopMinStars,
              Math.round(
                targetStarCount(width, height) * moodMotion.starDensity,
              ),
            );
      if (slowFrameCount >= STARFIELD_EFFECTS.slowFrameReductionCount) {
        performanceStarLimit = Math.max(
          minimumCount,
          Math.floor(performanceStarLimit * 0.8),
        );
        slowFrameCount = 0;
      }

      const naturalStarCount = Math.max(
        STARFIELD_EFFECTS.mobileMinStars,
        Math.round(targetStarCount(width, height) * moodMotion.starDensity),
      );
      if (frameDuration <= STARFIELD_EFFECTS.slowFrameThresholdMs) {
        performanceStarLimit = Math.min(
          naturalStarCount,
          performanceStarLimit + 0.05,
        );
      }
      const desiredStarCount = Math.min(
        naturalStarCount,
        Math.floor(performanceStarLimit),
      );
      if (stars.length > desiredStarCount) {
        stars = stars.slice(0, desiredStarCount);
      } else {
        while (stars.length < desiredStarCount) {
          stars.push(createStar(width, height));
        }
      }

      updateIntroPosition(time);
      setScreenShake(time);
      const attachedLimit =
        width <= STARFIELD_EFFECTS.mobileBreakpoint
          ? INTRO_EFFECTS.attachedStarsMobile
          : INTRO_EFFECTS.attachedStarsDesktop;
      let attachedCount = 0;
      for (const star of stars) {
        if (star.attached) attachedCount += 1;
      }

      for (const star of stars) {
        let targetInfluence = 0;
        let distanceToMoon = Number.POSITIVE_INFINITY;
        if (hasMoonPosition) {
          distanceToMoon = Math.hypot(
            star.x - activeMoonX,
            star.y - activeMoonY,
          );
          if (
            activeIntroElapsed <=
            INTRO_EFFECTS.starReleaseAtMs +
              INTRO_EFFECTS.starReleaseInfluenceFadeMs
          ) {
            const proximity = clamp(
              1 - distanceToMoon / INTRO_EFFECTS.influenceRadius,
              0,
              1,
            );
            targetInfluence = proximity * proximity * (3 - 2 * proximity);
          }
        }

        if (
          !introReleased &&
          activeIntroElapsed >= 0 &&
          activeIntroElapsed < INTRO_EFFECTS.starReleaseAtMs &&
          !star.attached &&
          attachedCount < attachedLimit &&
          distanceToMoon <= INTRO_EFFECTS.influenceRadius
        ) {
          star.attached = true;
          star.orbitAngle = Math.atan2(
            star.y - activeMoonY,
            star.x - activeMoonX,
          );
          attachedCount += 1;
        }

        if (star.attached) {
          const delayedPoint = delayedMoonPoint(time, star.followDelayMs);
          if (delayedPoint) {
            star.orbitAngle += star.orbitSpeed * deltaSeconds;
            const targetX =
              delayedPoint.x + Math.cos(star.orbitAngle) * star.orbitRadius;
            const targetY =
              delayedPoint.y + Math.sin(star.orbitAngle) * star.orbitRadius;
            const follow = Math.min(1, deltaSeconds * 9);
            star.x += (targetX - star.x) * follow;
            star.y += (targetY - star.y) * follow;
          }
          targetInfluence = Math.max(targetInfluence, 0.78);
        } else {
          star.x += star.driftX * moodMotion.drift * deltaSeconds;
          star.y += star.driftY * moodMotion.drift * deltaSeconds;
          if (star.releaseAge < 0.75) {
            const impulseFade = 1 - star.releaseAge / 0.75;
            star.x += star.releaseVelocityX * impulseFade * deltaSeconds;
            star.y += star.releaseVelocityY * impulseFade * deltaSeconds;
            star.releaseAge += deltaSeconds;
          }
        }

        star.influence +=
          (targetInfluence - star.influence) * Math.min(1, deltaSeconds * 4.5);
        star.phase +=
          star.twinkleSpeed *
          (1 + star.influence * 2.1) *
          moodMotion.twinkle *
          deltaSeconds;
        if (!star.attached) {
          if (star.x < -2) star.x = width + 2;
          else if (star.x > width + 2) star.x = -2;
          if (star.y < -2) star.y = height + 2;
          else if (star.y > height + 2) star.y = -2;
        }
      }

      if (time >= nextShootingStarTime) {
        if (shootingStars.length < SHOOTING_STAR_EFFECTS.maxActive) {
          shootingStars.push(createShootingStar(width, height, moodMotion));
        }
        nextShootingStarTime =
          time +
          randomBetween(
            SHOOTING_STAR_EFFECTS.minIntervalMs,
            SHOOTING_STAR_EFFECTS.maxIntervalMs,
          ) *
            moodMotion.shootingInterval;
      }

      let activeShootingCount = 0;
      for (const shootingStar of shootingStars) {
        shootingStar.age += deltaSeconds;
        shootingStar.x += shootingStar.velocityX * deltaSeconds;
        shootingStar.y += shootingStar.velocityY * deltaSeconds;
        if (
          shootingStar.age < shootingStar.lifetime &&
          shootingStar.x < width + 180 &&
          shootingStar.x > -180 &&
          shootingStar.y < height + 180
        ) {
          shootingStars[activeShootingCount] = shootingStar;
          activeShootingCount += 1;
        }
      }
      shootingStars.length = activeShootingCount;

      for (const particle of ribbonParticles) {
        if (!particle.active) continue;
        particle.age += deltaSeconds;
        particle.x += particle.velocityX * deltaSeconds;
        particle.y += particle.velocityY * deltaSeconds;
        if (particle.age >= particle.lifetime) particle.active = false;
      }

      drawScene(true, time);
      animationFrame = window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (animationFrame !== null || document.hidden || reducedMotion) return;
      previousFrameTime = 0;
      nextShootingStarTime =
        performance.now() +
        randomBetween(
          SHOOTING_STAR_EFFECTS.minIntervalMs,
          SHOOTING_STAR_EFFECTS.maxIntervalMs,
        );
      animationFrame = window.requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
        previousFrameTime = 0;
      } else if (reducedMotion) {
        drawScene(false, performance.now());
      } else {
        startAnimation();
      }
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      reducedMotionRef.current = reducedMotion;
      if (reducedMotion) {
        if (animationFrame !== null) {
          window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
        moodMotion = { ...moodTargetRef.current };
        root.removeAttribute('data-landing-shake');
        root.style.setProperty('--intro-shake-x', '0px');
        root.style.setProperty('--intro-shake-y', '0px');
        shakeIsActive = false;
        drawScene(false, performance.now());
      } else {
        startAnimation();
      }
    };

    resize();
    redrawRef.current = () => {
      if (reducedMotion) {
        moodMotion = { ...moodTargetRef.current };
        resize();
      } else {
        drawScene(true, performance.now());
      }
    };
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionPreference?.addEventListener('change', handleMotionPreferenceChange);
    if (reducedMotion) drawScene(false, performance.now());
    else startAnimation();

    return () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
      }
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionPreference?.removeEventListener(
        'change',
        handleMotionPreferenceChange,
      );
      if (previousShakeAttribute === null) {
        root.removeAttribute('data-landing-shake');
      } else {
        root.setAttribute('data-landing-shake', previousShakeAttribute);
      }
      root.style.setProperty('--intro-shake-x', previousShakeX);
      root.style.setProperty('--intro-shake-y', previousShakeY);
      redrawRef.current = null;
    };
  }, []);

  useEffect(() => {
    moodTargetRef.current = {
      starDensity: moodConfig.starDensity,
      drift: moodConfig.drift,
      twinkle: moodConfig.twinkle,
      shootingInterval: moodConfig.shootingInterval,
      shootingSpeed: moodConfig.shootingSpeed,
      shootingTail: moodConfig.shootingTail,
    };
    if (reducedMotionRef.current) redrawRef.current?.();
  }, [moodConfig]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div
        className={[
          styles.moodLayer,
          mood === 'terror' ? styles.terror : '',
          mood === 'scifi' ? styles.scifi : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-mood={mood}
        style={moodStyle}
        aria-hidden="true"
      />
    </>
  );
}
