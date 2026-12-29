import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { setupServer } from 'msw/node';
import type { ReactNode } from 'react';
import { vi } from 'vitest';

export const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
export const location = { search: new URLSearchParams(), path: '/' };

// Changes first ask for the CSRF cookie.
export const server = setupServer(
  http.get('http://localhost:8000/sanctum/csrf-cookie', () => new HttpResponse(null, { status: 204 })),
);

/** Every request the screens sent to the API, to assert what was asked. */
export const sent: { method: string; path: string; body: unknown; headers: Headers }[] = [];
server.events.on('request:start', async ({ request }) => {
  const url = new URL(request.url);
  const body = await request
    .clone()
    .json()
    .catch(() => null);
  sent.push({ method: request.method, path: url.pathname.replace('/api/v1', ''), body, headers: request.headers });
});

type Method = 'get' | 'post' | 'patch' | 'put' | 'delete';

export function answer(method: Method, path: string, body: JsonBodyType, status = 200) {
  server.use(
    http[method](`http://localhost:8000/api/v1${path}`, () =>
      status === 204 ? new HttpResponse(null, { status }) : HttpResponse.json(body, { status }),
    ),
  );
}

export function open(screen: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { user: userEvent.setup(), ...render(<QueryClientProvider client={client}>{screen}</QueryClientProvider>) };
}

export const account = {
  id: '1',
  name: 'Agent Démo',
  email: 'agent@example.com',
  phone: null,
  role: 'admin',
  email_verified: true,
  two_factor_enabled: true,
  marketing_consent: false,
  disabled: false,
  establishment_ids: ['1'],
};

export const establishment = {
  id: '1',
  name: 'Espace Démo',
  address: null,
  timezone: 'Africa/Abidjan',
  email: null,
  phone: null,
};

export const resource = {
  id: '3',
  establishment_id: '1',
  name: 'Salle Baobab',
  amenities: [] as string[],
  bedrooms: [] as { name: string; beds: string }[],
  type: 'room',
  description: null,
  mode: 'slot',
  capacity: 8,
  is_exclusive: true,
  duration_minutes: 60,
  buffer_minutes: 0,
  price: { amount: 15000, currency: 'XOF' },
  auto_confirm: false,
  min_notice_minutes: 120,
  max_horizon_days: 90,
  cancellation_hours: 24,
  published: true,
  establishment,
  photos: [{ id: '5', url: 'http://localhost:8000/storage/a.webp' }],
  views: [],
};

const today = new Date().toISOString().slice(0, 10);

export const booking = (id: string, status = 'pending', hour = '09') => ({
  id,
  number: `R-${id}`,
  status,
  resource: { id: '3', name: 'Salle Baobab' },
  establishment_id: '1',
  timezone: 'Africa/Abidjan',
  starts_at: `${today}T${hour}:00:00+00:00`,
  ends_at: `${today}T${hour}:30:00+00:00`,
  expires_at: null,
  party_size: 2,
  price: { amount: 15000, currency: 'XOF' },
  cancellation_hours: 24,
  client_name: 'Awa Koné',
  client_email: 'awa@example.com',
});

export const slot = {
  starts_at: `${today}T14:00:00+00:00`,
  ends_at: `${today}T15:00:00+00:00`,
  available: true,
  remaining: 1,
};

export const paged = <T,>(data: T[], perPage = 25, total = data.length) => ({
  data,
  meta: { page: 1, per_page: perPage, total },
});

/** The lists most screens need. */
export function catalogue() {
  answer('get', '/admin/establishments', { data: [establishment] });
  answer('get', '/admin/resources', { data: [resource] });
}
