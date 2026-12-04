import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { SeriesSearch } from '../features/series/SeriesSearch';

// Usa los datos simulados (VITE_USE_MOCK_API sin definir en las pruebas).
test('sugiere series al escribir y permite elegir una con el teclado', async () => {
  const onSelect = vi.fn();
  render(<SeriesSearch onSelect={onSelect} />);

  await userEvent.type(screen.getByRole('combobox'), 'orbita');

  expect(
    await screen.findByRole('option', { name: /Órbita Silenciosa/ }),
  ).toBeInTheDocument();

  await userEvent.keyboard('{ArrowDown}{Enter}');
  expect(onSelect).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Órbita Silenciosa' }),
  );
});

test('informa cuando no hay resultados', async () => {
  render(<SeriesSearch onSelect={vi.fn()} />);

  await userEvent.type(screen.getByRole('combobox'), 'zzzz');

  expect(
    await screen.findByText('No encontramos series para «zzzz».'),
  ).toBeInTheDocument();
});

test('busca por palabras de la sinopsis sin distinguir tildes', async () => {
  render(<SeriesSearch onSelect={vi.fn()} />);

  await userEvent.type(screen.getByRole('combobox'), 'chef joven sandwiches');

  expect(
    await screen.findByRole('option', {
      name: /Servicio de Medianoche/,
    }),
  ).toBeInTheDocument();
});
