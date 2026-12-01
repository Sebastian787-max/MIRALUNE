import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// Sin `globals` de Vitest, Testing Library no desmonta solo entre pruebas.
vi.stubEnv('VITE_USE_MOCK_API', 'true');
beforeEach(() => {
  vi.stubEnv('VITE_USE_MOCK_API', 'true');
});
afterEach(cleanup);
