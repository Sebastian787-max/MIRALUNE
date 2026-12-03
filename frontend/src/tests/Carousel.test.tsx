import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Carousel } from '../components/Carousel';

test('no duplica una lista corta ni muestra flechas inútiles', () => {
  render(
    <Carousel label="Series populares">
      <button key="serie-breve" type="button">
        Serie breve
      </button>
    </Carousel>,
  );

  const copies = screen.getAllByRole('button', {
    name: 'Serie breve',
    hidden: true,
  });

  expect(copies).toHaveLength(1);
  expect(copies[0].tabIndex).toBe(0);
  expect(
    screen.queryByRole('button', {
      name: /Desplazar Series populares/,
    }),
  ).not.toBeInTheDocument();
});

test('deduplica items repetidos aunque reciban la misma clave', () => {
  render(
    <Carousel label="Parecidas">
      <button key="same" type="button">
        Serie única
      </button>
      <button key="same" type="button">
        Serie única
      </button>
    </Carousel>,
  );

  expect(
    screen.getAllByRole('button', { name: 'Serie única', hidden: true }),
  ).toHaveLength(1);
});
