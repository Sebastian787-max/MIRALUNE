import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Carousel } from '../components/Carousel';

test('repite una lista corta y mantiene accesible una sola copia', () => {
  render(
    <Carousel label="Series populares">
      <button type="button">Serie breve</button>
    </Carousel>,
  );

  const copies = screen.getAllByRole('button', {
    name: 'Serie breve',
    hidden: true,
  });

  expect(copies).toHaveLength(24);
  expect(copies.filter((button) => button.tabIndex === 0)).toHaveLength(1);
});
