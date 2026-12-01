import { useEffect, useState } from 'react';
import { ApiError } from '../services/seriesService';

export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

type Loader<T> = (signal: AbortSignal) => Promise<T>;

const GENERIC_ERROR = 'Ocurrió un error inesperado. Inténtalo de nuevo.';

/**
 * Ejecuta `load` cada vez que cambia su identidad (memorízalo con useCallback o useMemo).
 * Cancela la solicitud anterior con AbortController para que una respuesta tardía
 * no sobrescriba a una más reciente. Con `load = null` el estado queda en reposo.
 */
export function useAsync<T>(load: Loader<T> | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    load: Loader<T>;
    attempt: number;
    state: AsyncState<T>;
  } | null>(null);

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const settle = (state: AsyncState<T>) => {
      if (!controller.signal.aborted) setResult({ load, attempt, state });
    };
    load(controller.signal).then(
      (data) => settle({ status: 'success', data }),
      (error: unknown) =>
        settle({
          status: 'error',
          message: error instanceof ApiError ? error.message : GENERIC_ERROR,
        }),
    );
    return () => controller.abort();
  }, [load, attempt]);

  // Mientras el resultado guardado sea de otra solicitud, la actual sigue cargando.
  let state: AsyncState<T> = { status: load ? 'loading' : 'idle' };
  if (load && result?.load === load && result.attempt === attempt) {
    state = result.state;
  }
  return { state, retry: () => setAttempt((value) => value + 1) };
}
