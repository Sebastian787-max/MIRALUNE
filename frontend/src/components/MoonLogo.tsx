import { useId } from 'react';

interface MoonLogoProps {
  className?: string;
  playClassName?: string;
}

/** Destello de cuatro puntas centrado en (0, 0), de radio 6. */
const SPARKLE_PATH =
  'M0 -6 Q0.9 -0.9 6 0 Q0.9 0.9 0 6 Q-0.9 0.9 -6 0 Q-0.9 -0.9 0 -6 Z';

const SPARKLES = [
  { x: 94, y: 4, scale: 1.2 },
  { x: 2, y: 14, scale: 0.7 },
  { x: 106, y: 30, scale: 0.55 },
  { x: 100, y: 94, scale: 0.6 },
];

/* Órbita: elipse inclinada. La mitad superior se dibuja detrás de la luna y la inferior delante. */
const ORBIT_TRANSFORM = 'rotate(-14 50 60)';
const ORBIT_BACK = 'M-10 60 A60 15 0 0 1 110 60';
const ORBIT_FRONT = 'M-10 60 A60 15 0 0 0 110 60';

/**
 * Logo de MiraLune: luna creciente con botón de play, órbita y destellos.
 * La luna queda centrada en el viewBox para que las animaciones giren y escalen sobre ella.
 * Decorativo (aria-hidden).
 */
export function MoonLogo({ className, playClassName }: MoonLogoProps) {
  // useId puede incluir caracteres que rompen url(#id) en SVG.
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `moon-gradient-${id}`;
  const orbitGradientId = `moon-orbit-${id}`;
  const maskId = `moon-mask-${id}`;

  return (
    <svg
      className={className}
      viewBox="-14 -14 128 128"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E2D6FF" />
          <stop offset="1" stopColor="#7654EE" />
        </linearGradient>
        {/* La órbita nace transparente a la izquierda, como una estela. */}
        <linearGradient
          id={orbitGradientId}
          x1="-10"
          y1="0"
          x2="110"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#E2D6FF" stopOpacity="0" />
          <stop offset="0.35" stopColor="#E2D6FF" />
          <stop offset="1" stopColor="#7654EE" />
        </linearGradient>
        <mask id={maskId}>
          <rect x="-14" y="-14" width="128" height="128" fill="white" />
          <circle cx="64" cy="40" r="34" fill="black" />
        </mask>
      </defs>

      <path
        d={ORBIT_BACK}
        transform={ORBIT_TRANSFORM}
        fill="none"
        stroke={`url(#${orbitGradientId})`}
        strokeWidth="2"
        strokeOpacity="0.45"
      />
      <circle
        cx="50"
        cy="50"
        r="44"
        fill={`url(#${gradientId})`}
        mask={`url(#${maskId})`}
      />
      <path
        className={playClassName}
        d="M53 37 L70 48 L53 59 Z"
        fill={`url(#${gradientId})`}
        stroke={`url(#${gradientId})`}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path
        d={ORBIT_FRONT}
        transform={ORBIT_TRANSFORM}
        fill="none"
        stroke={`url(#${orbitGradientId})`}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {SPARKLES.map(({ x, y, scale }) => (
        <path
          key={`${x}-${y}`}
          d={SPARKLE_PATH}
          transform={`translate(${x} ${y}) scale(${scale})`}
          fill="#E2D6FF"
        />
      ))}
    </svg>
  );
}
