import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { StarfieldBackground } from '../components/StarfieldBackground';
import { AmbientMoodProvider } from '../context/AmbientMoodContext';
import { SeriesCard } from '../features/series/SeriesCard';

function renderStarfield() {
  return render(
    <AmbientMoodProvider>
      <StarfieldBackground />
    </AmbientMoodProvider>,
  );
}

function createCanvasContext() {
  const gradient = { addColorStop: vi.fn() };
  return {
    arc: vi.fn(),
    beginPath: vi.fn(),
    clearRect: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
    fill: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    restore: vi.fn(),
    save: vi.fn(),
    setTransform: vi.fn(),
    stroke: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('mantiene un solo canvas decorativo y cancela el frame al desmontar', () => {
  const context = createCanvasContext();
  const animationFrame = vi.fn(() => 27);
  const cancelFrame = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  vi.stubGlobal('requestAnimationFrame', animationFrame);
  vi.stubGlobal('cancelAnimationFrame', cancelFrame);

  const { container, unmount } = renderStarfield();
  const canvas = container.querySelector('canvas');

  expect(container.querySelectorAll('canvas')).toHaveLength(1);
  expect(canvas).toHaveAttribute('aria-hidden', 'true');
  expect(canvas).toHaveAttribute('tabindex', '-1');
  expect(animationFrame).toHaveBeenCalledOnce();

  unmount();

  expect(cancelFrame).toHaveBeenCalledWith(27);
});

test('con movimiento reducido dibuja estrellas estáticas y no inicia RAF', () => {
  const context = createCanvasContext();
  const animationFrame = vi.fn(() => 27);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context);
  vi.stubGlobal('requestAnimationFrame', animationFrame);
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));

  renderStarfield();

  expect(context.arc).toHaveBeenCalled();
  expect(animationFrame).not.toHaveBeenCalled();
  expect(context.createLinearGradient).not.toHaveBeenCalled();
});

test.each([
  ['Acción', 'accion', 'rgb(255 148 72 / 10%)', 'rgb(255 175 106 / 6%)'],
  ['Terror', 'terror', 'rgb(4 3 14 / 42%)', 'rgb(91 77 132 / 16%)'],
  ['Romance', 'romance', 'rgb(240 128 190 / 11%)', 'rgb(240 128 190 / 7%)'],
  ['Ciencia ficción', 'scifi', 'rgb(62 224 255 / 11%)', 'rgb(62 224 255 / 9%)'],
])(
  'el foco en una serie de %s cambia el ambiente del fondo',
  (genre, mood, wash, fog) => {
    const { container } = render(
      <AmbientMoodProvider>
        <StarfieldBackground />
        <SeriesCard
          series={{
            id: 'mood-test',
            source: 'tmdb',
            title: 'Serie de prueba',
            firstAirDate: '2024-01-01',
            genres: [genre],
          }}
          onSelect={vi.fn()}
        />
      </AmbientMoodProvider>,
    );
    const card = screen.getByRole('button', { name: /Serie de prueba/ });
    const moodLayer = container.querySelector<HTMLElement>('[data-mood]');
    if (!moodLayer) throw new Error('No se encontró la capa de ambiente');

    expect(moodLayer).toHaveAttribute('data-mood', 'default');
    fireEvent.focus(card);
    expect(moodLayer).toHaveAttribute('data-mood', mood);
    expect(moodLayer.style.getPropertyValue('--mood-wash')).toBe(wash);
    expect(moodLayer.style.getPropertyValue('--fog-wash')).toBe(fog);
    if (mood === 'scifi') {
      expect(moodLayer.style.getPropertyValue('--scanline-color')).toBe(
        'rgb(139 240 255 / 12%)',
      );
    }

    fireEvent.blur(card);
    expect(moodLayer).toHaveAttribute('data-mood', 'default');
  },
);
