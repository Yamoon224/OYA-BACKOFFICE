import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { location, router, sent, server } from './helpers';

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => location.search,
  usePathname: () => location.path,
}));

beforeAll(() => server.listen());
afterAll(() => server.close());
afterEach(() => {
  cleanup();
  localStorage.clear();
  server.resetHandlers();
  location.search = new URLSearchParams();
  location.path = '/';
  sent.length = 0;
  vi.clearAllMocks();
});
