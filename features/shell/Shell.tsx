'use client';

import { QueryCache, QueryClient, QueryClientProvider, MutationCache } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Loading, Notice } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import type { Role } from '@/lib/api/types';
import { roleLabels } from '@/lib/labels';
import { atLeast, useLogout, useUser } from '@/features/session/hooks';
import { LiveAlerts } from '@/features/bookings/LiveAlerts';
import { usePendingCount } from '@/features/bookings/hooks';
import { fill, t } from '@/lib/i18n';
import { ThemeToggle } from './ThemeToggle';

const publicPaths = ['/connexion', '/mot-de-passe-oublie', '/reinitialiser'];

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [client] = useState(() => {
    // A session closed for inactivity, or missing 2FA, sends the user where it can be fixed.
    const onError = (error: unknown, client: QueryClient) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === 'two_factor_setup_required') router.push('/securite');
      if (error.code === 'session_expired' || error.code === 'unauthenticated') {
        client.setQueryData(['me'], null);
      }
    };
    const queryClient: QueryClient = new QueryClient({
      queryCache: new QueryCache({ onError: (error) => onError(error, queryClient) }),
      mutationCache: new MutationCache({ onError: (error) => onError(error, queryClient) }),
      defaultOptions: {
        queries: {
          staleTime: 10_000,
          retry: (count, error) => !(error instanceof ApiError && error.status < 500 && error.status > 0) && count < 1,
        },
      },
    });
    return queryClient;
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const menu: { href: string; label: string; role: Role }[] = [
  { href: '/', label: t.menu.pending, role: 'agent' },
  { href: '/reservations', label: t.menu.bookings, role: 'agent' },
  { href: '/planning', label: t.menu.planning, role: 'agent' },
  { href: '/saisie', label: t.menu.entry, role: 'agent' },
  { href: '/ressources', label: t.menu.resources, role: 'manager' },
  { href: '/fermetures', label: t.menu.closures, role: 'manager' },
  { href: '/statistiques', label: t.menu.reports, role: 'manager' },
  { href: '/etablissements', label: t.menu.establishments, role: 'manager' },
  { href: '/utilisateurs', label: t.menu.users, role: 'admin' },
  { href: '/audit', label: t.menu.audit, role: 'admin' },
  { href: '/parametres', label: t.menu.settings, role: 'admin' },
];

export function Shell({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  const user = useUser();
  const logout = useLogout();
  const router = useRouter();
  const path = usePathname();
  const open = publicPaths.includes(path);
  // On a phone the menu takes the screen only when asked for.
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!open && user.data === null) router.replace('/connexion');
  }, [open, user.data, router]);

  if (open) return <main className="p-4">{children}</main>;
  if (user.error) return <Notice tone="error">{user.error.message}</Notice>;
  if (!user.data) return <Loading />;
  if (!atLeast(user.data.role, 'agent')) {
    return <Notice tone="error">{t.menu.noAccess}</Notice>;
  }

  return (
    <div className="min-h-screen md:flex">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        {t.menu.skip}
      </a>
      <nav
        className="border-b border-muted/30 bg-surface p-2 md:w-56 md:border-r md:border-b-0"
        aria-label={t.menu.label}
      >
        <button
          type="button"
          aria-expanded={expanded}
          className="flex min-h-11 w-full items-center justify-between rounded-md px-3 font-medium md:hidden"
          onClick={() => setExpanded((value) => !value)}
        >
          <span>
            {t.menu.button} : {menu.find((e) => (e.href === '/' ? path === '/' : path.startsWith(e.href)))?.label}
          </span>
          <span className="flex items-center gap-3">
            {!expanded && <PendingBadge />}
            <span aria-hidden>{expanded ? '×' : '☰'}</span>
          </span>
        </button>
        <div className={`md:block ${expanded ? '' : 'hidden'}`}>
          <ul className="flex flex-col gap-1">
            {menu
              .filter((entry) => atLeast(user.data?.role, entry.role))
              .map((entry) => {
                const current = entry.href === '/' ? path === '/' : path.startsWith(entry.href);
                return (
                  <li key={entry.href}>
                    <Link
                      href={entry.href}
                      aria-current={current ? 'page' : undefined}
                      onClick={() => setExpanded(false)}
                      className={`flex min-h-11 items-center whitespace-nowrap rounded-md px-3 ${current ? 'bg-primary text-on-primary' : ''}`}
                    >
                      {entry.label}
                      {entry.href === '/' && <PendingBadge />}
                    </Link>
                  </li>
                );
              })}
          </ul>
          <div className="mt-3 hidden text-sm text-muted md:block">
            <p>{user.data.name}</p>
            <p>{roleLabels[user.data.role]}</p>
          </div>
          <ThemeToggle
            initialDark={dark}
            className="min-h-11 rounded-md px-3 underline aria-pressed:bg-primary aria-pressed:text-on-primary"
          />
          <button type="button" className="min-h-11 px-3 underline" onClick={() => logout.mutate()}>
            {t.menu.signOut}
          </button>
        </div>
      </nav>
      <main id="content" className="min-w-0 flex-1 p-4">
        <LiveAlerts path={path} />
        {children}
      </main>
    </div>
  );
}

function PendingBadge() {
  const total = usePendingCount();
  if (!total) return null;
  return (
    <span
      className="ml-2 rounded-full bg-danger px-2 text-sm text-background"
      aria-label={fill(t.alerts.toProcess, { count: total })}
    >
      {total}
    </span>
  );
}
