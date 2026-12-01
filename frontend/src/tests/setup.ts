import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.stubEnv('VITE_USE_MOCK_API', 'true');

// Sin `globals` de Vitest, Testing Library no desmonta solo entre pruebas.
afterEach(cleanup);
