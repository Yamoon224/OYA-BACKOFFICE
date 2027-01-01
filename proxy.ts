import { NextResponse, type NextRequest } from 'next/server';

/** Content Security Policy with a per request nonce (spec section 9). */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
  const dev = process.env.NODE_ENV === 'development';
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  const monitoring = dsn ? ` ${new URL(dsn).origin}` : '';
  const reverb = `${process.env.NEXT_PUBLIC_REVERB_SCHEME === 'https' ? 'wss' : 'ws'}://${process.env.NEXT_PUBLIC_REVERB_HOST ?? 'localhost'}:${process.env.NEXT_PUBLIC_REVERB_PORT ?? '8080'}`;

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    // The tiles of the map on the taxi screen.
    `img-src 'self' data: blob: ${api} https://tile.openstreetmap.org`,
    `connect-src 'self' ${api} ${reverb}${dev ? ' ws:' : ''}${monitoring}`,
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');

  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', csp);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  return response;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'] };
