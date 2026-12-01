import { expect, test } from 'vitest';
import { getMoodForGenres } from '../config/visualEffects';

test('maps localized genres to the first supported ambient mood', () => {
  expect(getMoodForGenres(['Drama', 'Ciencia ficción', 'Acción'])).toBe(
    'scifi',
  );
  expect(getMoodForGenres(['Drama', 'Romance'])).toBe('romance');
  expect(getMoodForGenres(['Drama', 'Suspenso'])).toBe('default');
});
