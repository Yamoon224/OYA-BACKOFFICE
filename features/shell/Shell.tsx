'use client';

import { QueryCache, QueryClient, QueryClientProvider, MutationCache } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Loading, Notice } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import type { Role } from '@/lib/api/types';
import { atLeast, useUser } from '@/features/session/hooks';
import { Login } from '@/features/session/screens';
import { LiveAlerts } from '@/features/bookings/LiveAlerts';
import { usePendingCount } from '@/features/bookings/hooks';
import { fill, t } from '@/lib/i18n';
import { NavIcon, type IconName } from './NavIcon';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

// The root is public too: signed out, it is the sign-in page.
const publicPaths = ['/mot-de-passe-oublie', '/reinitialiser'];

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

type Entry = { href: string; label: string; role: Role; icon: IconName };

const groups: { title: string; entries: Entry[] }[] = [
  {
    title: t.groups.steering,
    entries: [
      { href: '/', label: t.menu.pending, role: 'agent', icon: 'dashboard' },
      { href: '/statistiques', label: t.menu.reports, role: 'manager', icon: 'chart' },
    ],
  },
  {
    title: t.groups.operations,
    entries: [
      { href: '/reservations', label: t.menu.bookings, role: 'agent', icon: 'bookings' },
      { href: '/planning', label: t.menu.planning, role: 'agent', icon: 'calendar' },
      { href: '/saisie', label: t.menu.entry, role: 'agent', icon: 'plus' },
    ],
  },
  {
    title: t.groups.transport,
    entries: [
      { href: '/courses', label: t.menu.rides, role: 'agent', icon: 'ride' },
      { href: '/taxis', label: t.menu.taxis, role: 'manager', icon: 'taxi' },
      { href: '/forfaits', label: t.menu.fares, role: 'manager', icon: 'fare' },
    ],
  },
  {
    title: t.groups.catalogue,
    entries: [
      { href: '/ressources', label: t.menu.resources, role: 'manager', icon: 'room' },
      { href: '/fermetures', label: t.menu.closures, role: 'manager', icon: 'closed' },
      { href: '/etablissements', label: t.menu.establishments, role: 'manager', icon: 'place' },
      { href: '/avis', label: t.menu.reviews, role: 'manager', icon: 'reviews' },
    ],
  },
  {
    title: t.groups.admin,
    entries: [
      { href: '/utilisateurs', label: t.menu.users, role: 'admin', icon: 'users' },
      { href: '/audit', label: t.menu.audit, role: 'admin', icon: 'audit' },
      { href: '/parametres', label: t.menu.settings, role: 'admin', icon: 'settings' },
    ],
  },
];

export function Shell({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  const user = useUser();
  const router = useRouter();
  const path = usePathname();
  const open = publicPaths.includes(path);
  // Unset: shown beside the page on a wide screen, hidden on a phone.
  const [menuOpen, setMenuOpen] = useState<boolean | null>(null);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    if (!open && path !== '/' && user.data === null) router.replace('/');
  }, [open, path, user.data, router]);

  if (open) return <main>{children}</main>;
  // Also when the API cannot be reached: the form then says why signing in fails.
  if (path === '/' && !user.data && !user.isPending) {
    return (
      <main>
        <Login />
      </main>
    );
  }
  if (user.error) return <Notice tone="error">{user.error.message}</Notice>;
  if (!user.data) return <Loading />;
  if (!atLeast(user.data.role, 'agent')) {
    return <Notice tone="error">{t.menu.noAccess}</Notice>;
  }

  // A wide screen keeps the icons; a phone opens or closes its drawer.
  const toggleMenu = () => {
    if (window.innerWidth >= 768) setNarrow((value) => !value);
    else setMenuOpen((value) => !value);
  };
  const compact = narrow ? 'md:sr-only' : '';
  const bar = 'flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 hover:bg-white/10';

  return (
    <div className="min-h-screen md:flex">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        {t.menu.skip}
      </a>
      {menuOpen && (
        <div aria-hidden className="fixed inset-0 z-10 bg-black/50 md:hidden" onClick={() => setMenuOpen(null)} />
      )}
      <nav
        className={`brand-bar fixed inset-y-0 left-0 z-20 w-64 shrink-0 flex-col p-3 md:sticky md:top-0 md:flex md:h-dvh ${
          narrow ? 'md:w-20' : ''
        } ${menuOpen ? 'flex' : 'hidden'}`}
        aria-label={t.menu.label}
      >
        <p className="mb-3 flex items-center gap-3 border-b border-white/15 pb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="" className="size-12 rounded-xl ring-1 ring-white/40" />
          <span className={`leading-tight ${compact}`}>
            <span className="block text-lg font-bold">{t.auth.brand}</span>
            <span className="text-sm text-white/75">{t.session.brand}</span>
          </span>
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {groups.map((group) => {
            const entries = group.entries.filter((entry) => atLeast(user.data?.role, entry.role));
            if (entries.length === 0) return null;
            return (
              <div key={group.title} className="mb-4">
                <p className={`px-3 pb-1 text-xs font-bold tracking-wider text-white/65 uppercase ${compact}`}>
                  {group.title}
                </p>
                <ul>
                  {entries.map((entry) => {
                    const current = entry.href === '/' ? path === '/' : path.startsWith(entry.href);
                    return (
                      <li key={entry.href}>
                        <Link
                          href={entry.href}
                          aria-current={current ? 'page' : undefined}
                          onClick={() => setMenuOpen(null)}
                          title={narrow ? entry.label : undefined}
                          className={`flex min-h-11 items-center gap-3 rounded-lg border-l-4 px-3 whitespace-nowrap ${
                            current ? 'border-white bg-white/15 font-bold' : 'border-transparent hover:bg-white/10'
                          }`}
                        >
                          <NavIcon name={entry.icon} />
                          <span className={compact}>{entry.label}</span>
                          {entry.href === '/' && (
                            <span className={compact}>
                              <PendingBadge />
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="border-t border-white/15 pt-2">
          <UserMenu user={user.data} placement="sidebar" compact={narrow} onNavigate={() => setMenuOpen(null)} />
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="brand-bar sticky top-0 z-[5] flex min-h-16 items-center gap-1 px-2">
          <button
            type="button"
            className={bar}
            aria-label={t.menu.button}
            title={t.common.collapse}
            onClick={toggleMenu}
          >
            <NavIcon name="menu" />
          </button>
          <span className="mr-auto" />
          <LiveAlerts path={path} />
          <ThemeToggle initialDark={dark} className={`${bar} text-sm whitespace-nowrap aria-pressed:bg-white/20`} />
          <UserMenu user={user.data} placement="header" />
        </header>
        <main id="content" className="min-w-0 flex-1 p-4 md:p-6">
          {children}
        </main>
      </div>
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
