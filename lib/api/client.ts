import createClient, { type Middleware } from 'openapi-fetch';
import type { paths } from './schema';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

/** Error returned by the API (RFC 9457). `code` is stable, `message` is meant for the user. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string[]> = {},
    readonly details: unknown = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function cookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/** Session cookie authentication: every change carries the CSRF token. */
const csrf: Middleware = {
  async onRequest({ request }) {
    request.headers.set('Accept', 'application/json');
    if (request.method === 'GET' || request.method === 'HEAD') return request;

    if (!cookie('XSRF-TOKEN')) {
      await fetch(`${API_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
    }
    const token = cookie('XSRF-TOKEN');
    if (token) request.headers.set('X-XSRF-TOKEN', token);
    return request;
  },
};

export const api = createClient<paths>({
  baseUrl: `${API_URL}/api/v1`,
  credentials: 'include',
  fetch: (request) => globalThis.fetch(request),
});
api.use(csrf);

interface Problem {
  title?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

/** Returns the body of a successful call and throws ApiError otherwise. */
export async function unwrap<T>(call: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  let result;
  try {
    result = await call;
  } catch {
    throw new ApiError(0, 'network', 'Connexion impossible. Vérifiez votre réseau puis réessayez.');
  }

  if (!result.response.ok) {
    const problem = (result.error ?? {}) as Problem;
    const firstField = Object.values(problem.errors ?? {})[0]?.[0];
    throw new ApiError(
      result.response.status,
      problem.code ?? 'http_error',
      firstField ?? problem.title ?? 'La demande a échoué.',
      problem.errors,
      problem,
    );
  }

  return result.data as T;
}

/** Multipart upload, which the typed client does not serialise. */
export async function uploadPhoto(resourceId: number, file: File): Promise<void> {
  const body = new FormData();
  body.append('photo', file);
  await unwrap(
    api.POST('/admin/resources/{id}/photos', {
      params: { path: { id: resourceId } },
      body: body as unknown as { photo: string },
      bodySerializer: () => body,
    }),
  );
}

export interface ViewUpload {
  kind: 'panorama' | 'model';
  label: string;
  file: File;
}

export async function uploadView(resourceId: number, { kind, label, file }: ViewUpload): Promise<void> {
  const body = new FormData();
  body.append('kind', kind);
  if (label) body.append('label', label);
  body.append('file', file);
  await unwrap(
    api.POST('/admin/resources/{id}/views', {
      params: { path: { id: resourceId } },
      body: body as unknown as { kind: 'panorama' | 'model'; file: string },
      bodySerializer: () => body,
    }),
  );
}

/** Signs a private websocket channel subscription with the session cookie. */
export async function authorizeChannel(socketId: string, channel: string): Promise<{ auth: string }> {
  if (!cookie('XSRF-TOKEN')) await fetch(`${API_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
  const response = await fetch(`${API_URL}/api/v1/broadcasting/auth`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': cookie('XSRF-TOKEN') ?? '',
    },
    body: JSON.stringify({ socket_id: socketId, channel_name: channel }),
  });
  if (!response.ok) throw new ApiError(response.status, 'forbidden', 'Abonnement refusé.');
  return (await response.json()) as { auth: string };
}

export function csvReportUrl(from: string, to: string, establishmentId?: number): string {
  const query = new URLSearchParams({ from, to, format: 'csv' });
  if (establishmentId) query.set('establishment_id', String(establishmentId));
  return `${API_URL}/api/v1/admin/reports/occupancy?${query}`;
}
