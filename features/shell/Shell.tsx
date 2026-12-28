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
  { href: '/', label: 'À traiter', role: 'agent' },
  { href: '/reservations', label: 'Réservations', role: 'agent' },
  { href: '/planning', label: 'Planning', role: 'agent' },
  { href: '/saisie', label: 'Saisie', role: 'agent' },
  { href: '/ressources', label: 'Ressources', role: 'manager' },
  { href: '/fermetures', label: 'Fermetures', role: 'manager' },
  { href: '/statistiques', label: 'Statistiques', role: 'manager' },
  { href: '/etablissements', label: 'Établissements', role: 'manager' },
  { href: '/utilisateurs', label: 'Utilisateurs', role: 'admin' },
  { href: '/audit', label: 'Audit', role: 'admin' },
  { href: '/parametres', label: 'Paramètres', role: 'admin' },
];

export function Shell({ children }: { children: ReactNode }) {
  const user = useUser();
  const logout = useLogout();
  const router = useRouter();
  const path = usePathname();
  const open = publicPaths.includes(path);

  useEffect(() => {
    if (!open && user.data === null) router.replace('/connexion');
  }, [open, user.data, router]);

  if (open) return <main className="p-4">{children}</main>;
  if (user.error) return <Notice tone="error">{user.error.message}</Notice>;
  if (!user.data) return <Loading />;
  if (!atLeast(user.data.role, 'agent')) {
    return <Notice tone="error">Ce compte n’a pas accès au backoffice.</Notice>;
  }

  return (
    <div className="min-h-screen md:flex">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        Aller au contenu
      </a>
      <nav
        className="border-b border-muted/30 bg-surface p-2 md:w-56 md:border-r md:border-b-0"
        aria-label="Menu principal"
      >
        <ul className="flex gap-1 overflow-x-auto md:flex-col">
          {menu
            .filter((entry) => atLeast(user.data?.role, entry.role))
            .map((entry) => {
              const current = entry.href === '/' ? path === '/' : path.startsWith(entry.href);
              return (
                <li key={entry.href}>
                  <Link
                    href={entry.href}
                    aria-current={current ? 'page' : undefined}
                    className={`flex min-h-11 items-center whitespace-nowrap rounded-md px-3 ${current ? 'bg-primary text-on-primary' : ''}`}
                  >
                    {entry.label}
                  </Link>
                </li>
              );
            })}
        </ul>
        <div className="mt-3 hidden text-sm text-muted md:block">
          <p>{user.data.name}</p>
          <p>{roleLabels[user.data.role]}</p>
        </div>
        <button type="button" className="min-h-11 px-3 underline" onClick={() => logout.mutate()}>
          Déconnexion
        </button>
      </nav>
      <main id="content" className="min-w-0 flex-1 p-4">
        {children}
      </main>
    </div>
  );
}
