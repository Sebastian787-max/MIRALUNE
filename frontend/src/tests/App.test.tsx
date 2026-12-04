import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test } from 'vitest';
import App from '../App';

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
});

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
  expect(
    screen.queryByRole('combobox', { name: 'Año de estreno' }),
  ).not.toBeInTheDocument();
  expect(await screen.findByRole('note')).toHaveTextContent(
    'Modo demostración',
  );
  expect(
    await screen.findByRole('button', { name: 'Drama', pressed: true }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: 'Rehacer mis gustos' }),
  ).toBeInTheDocument();

  const recommendations = await screen.findByRole('list', {
    name: 'Recomendadas para ti',
  });
  await waitFor(() =>
    expect(within(recommendations).getAllByRole('button')).toHaveLength(12),
  );
  const recommendationCopy = within(recommendations)
    .getAllByRole('button')
    .map((button) => button.textContent ?? '')
    .join(' ');
  expect(recommendationCopy).toContain('Animación');
  expect(recommendationCopy).toContain('Comedia');
  expect(recommendationCopy).toContain('Documental');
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

test('recomendadas prioriza anime cuando la semilla es anime', async () => {
  sessionStorage.setItem('miralune:introSeen', 'true');
  localStorage.setItem(
    'miralune:tasteProfile',
    JSON.stringify({
      genres: [7],
      era: 'any',
      length: 'any',
      pace: 'balanced',
      tone: [],
      seedSeries: [{ source: 'demo', id: '17' }],
      skipped: false,
    }),
  );
  render(<App />);

  const recommendations = await screen.findByRole('list', {
    name: 'Recomendadas para ti',
  });
  await waitFor(() =>
    expect(within(recommendations).getAllByRole('button')[0]).toHaveTextContent(
      'Lluvia de Cometas',
    ),
  );
});

test('al elegir una búsqueda abre la ficha y permite cambiar el país', async () => {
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

  await userEvent.type(
    screen.getByPlaceholderText('Busca una serie que te guste…'),
    'orbita',
  );
  await userEvent.click(
    await screen.findByRole(
      'option',
      { name: /Órbita Silenciosa/ },
      { timeout: 3000 },
    ),
  );

  expect(
    await screen.findByRole('heading', { name: 'Órbita Silenciosa' }),
  ).toBeInTheDocument();
  expect(
    await screen.findByRole('heading', { name: 'Dónde verla' }),
  ).toBeInTheDocument();
  const countrySelect = await screen.findByRole('combobox', { name: 'País' });
  await userEvent.selectOptions(countrySelect, 'MX');
  expect(countrySelect).toHaveValue('MX');
  expect(
    await screen.findByText(
      'La disponibilidad no se consulta en el modo demostración.',
    ),
  ).toBeInTheDocument();
});
