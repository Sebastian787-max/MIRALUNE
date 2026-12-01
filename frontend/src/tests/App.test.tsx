import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import App from '../App';

beforeEach(() => sessionStorage.clear());
beforeEach(() => localStorage.clear());

test('la intro se puede saltar y no se repite en la misma sesión', async () => {
  const { container, unmount } = render(<App />);
  const starfield = container.querySelector('canvas');

  expect(starfield).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Saltar' }));

  await waitFor(
    () =>
      expect(
        screen.queryByRole('button', { name: 'Saltar' }),
      ).not.toBeInTheDocument(),
    { timeout: 3000 },
  );
  expect(container.querySelector('canvas')).toBe(starfield);
  expect(sessionStorage.getItem('miralune:introSeen')).toBe('true');

  unmount();
  render(<App />);
  expect(
    screen.queryByRole('button', { name: 'Saltar' }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: '¿Qué géneros te gustan?' }),
  ).toBeInTheDocument();
});

test('muestra las secciones de recomendación con datos simulados', async () => {
  sessionStorage.setItem('miralune:introSeen', 'true');
  localStorage.setItem(
    'miralune:tasteProfile',
    JSON.stringify({
      genres: [],
      era: 'any',
      length: 'any',
      pace: 'balanced',
      tone: [],
      seedSeries: [],
      skipped: true,
    }),
  );
  render(<App />);

  for (const title of ['Recomendadas para ti', 'Populares', 'Por género']) {
    expect(
      screen.getByRole('heading', { level: 2, name: title }),
    ).toBeInTheDocument();
  }
  expect(await screen.findByRole('note')).toHaveTextContent(
    'Modo demostración',
  );
  expect(
    await screen.findByRole('button', { name: 'Drama', pressed: true }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Rehacer mis gustos' }),
  ).toBeInTheDocument();
});

test('omitir el cuestionario muestra recomendaciones populares', async () => {
  sessionStorage.setItem('miralune:introSeen', 'true');
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: 'Omitir' }));
  expect(
    await screen.findByText('Series populares para empezar'),
  ).toBeInTheDocument();
  expect(localStorage.getItem('miralune:tasteProfile')).not.toBeNull();
});
